import { z } from 'zod';
import { MODELS } from '@/lib/ai/models';
import { runStructured } from '@/lib/ai/run';
import {
  BLOCK_SCHEMAS, Block01XRaySchema, Block04GapsDiffSchema, Block12CompetitorMatrixSchema,
  type AgentName, type AnimationTypeSchema, type BlockKey,
} from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { BLOCK_SYSTEM, buildBlockPrompt } from '@/lib/blocks/prompts';
import { validateBlock } from '@/lib/blocks/validate';
import { createAdminClient } from '@/lib/supabase/admin';
import { recommendTools } from '@/lib/tools/catalog-engine';

export async function emitTelemetry(projectId: string, phase: string, animation: z.infer<typeof AnimationTypeSchema>, message: string, progress: number, artifact?: string, block?: BlockKey, agent?: { name: AgentName; tool?: string }) {
  const { error } = await createAdminClient().from('scan_telemetry').insert({
    project_id: projectId, phase_code: phase, animation_type: animation, message,
    active_artifact: artifact ?? null, progress_pct: progress, unlocked_block_key: block ?? null,
    agent_name: agent?.name ?? null, tool_name: agent?.tool ?? null,
  });
  if (error) throw error;
}

export const SavedContextSchema = z.object({
  evidence: z.string(),
  source_refs: z.array(z.string()),
  original_hero: z.string(),
  original_subheadline: z.string().nullable().default(null),
  source_type: z.enum(['readme', 'landing_page']).default('readme'),
  tool_gaps: z.array(z.string()).default([]),
  monthly_budget: z.number().nullable().default(null),
  detected_stack: Block01XRaySchema.shape.detected_stack.default([]),
  competitors: z.array(z.object({ domain: z.string(), website_url: z.string(), evidence: z.array(z.object({ url: z.string() })) })).default([]),
  source_excerpts: z.string().default(''),
  repo_artifacts: z.array(z.object({ path: z.string(), content: z.string() })).default([]),
  repo_manifest: z.array(z.string()).default([]),
});
export type SavedContext = z.input<typeof SavedContextSchema>;

export async function generateAndSaveBlock(projectId: string, key: BlockKey, input: SavedContext, progress = 100, scanRequestId?: string) {
  const context = SavedContextSchema.parse(input);
  const admin = createAdminClient();
  const definition = BLOCKS.find((item) => item.key === key)!;
  const started = Date.now();
  if (scanRequestId) {
    // A retried run from an older scan request must not touch the current report.
    const { data: current, error: readError } = await admin.from('projects').select('scan_request_id').eq('id', projectId).maybeSingle();
    if (readError) throw readError;
    if (current && current.scan_request_id !== scanRequestId) return { warning: 'Stale scan request. Output discarded.', output: null };
  }
  const { error: startError } = await admin.from('project_blocks').upsert({ project_id: projectId, block_key: key, status: 'running' });
  if (startError) throw startError;
  await emitTelemetry(projectId, key, definition.animation, 'Preparing ' + definition.short.toLowerCase(), progress);

  let output;
  let modelId = 'deterministic';
  try {
    if (key === 'block_10_tools_stack') {
      const { data, error } = await admin.from('project_block_payloads').select('payload').eq('project_id', projectId).eq('block_key', 'block_01_xray').maybeSingle();
      if (error) throw error;
      const parsed = Block01XRaySchema.safeParse(data?.payload);
      output = await recommendTools(admin, parsed.success ? parsed.data : null, context.tool_gaps, context.monthly_budget);
    } else {
      if (key === 'block_12_competitor_matrix' && !context.competitors.length) throw new Error('No competitor evidence');
      modelId = key === 'block_01_xray' || key === 'block_02_audit_100' ? MODELS.extract() : MODELS.copy();
      const generated = await runStructured({
        modelId,
        schema: BLOCK_SCHEMAS[key],
        system: BLOCK_SYSTEM,
        prompt: buildBlockPrompt(key, context.evidence),
        projectId,
        step: `ai.${key}`,
      });
      output = validateBlock(key, generated, context.source_refs, context.original_hero);
      if (key === 'block_01_xray') {
        const inventory = Block01XRaySchema.parse(output);
        const stack = new Map([...inventory.detected_stack, ...context.detected_stack].map((item) => [item.name.toLowerCase(), item]));
        output = { ...inventory, detected_stack: [...stack.values()].slice(0, 20) };
      }
      if (key === 'block_04_gaps_diff') output = { ...Block04GapsDiffSchema.parse(output), original_subheadline: context.original_subheadline };
      if (key === 'block_12_competitor_matrix') {
        const matrix = Block12CompetitorMatrixSchema.parse(output);
        const domains = new Set<string>();
        for (const competitor of matrix.competitors) {
          const source = context.competitors.find((candidate) => candidate.domain === competitor.domain);
          if (!source || domains.has(source.domain)) throw new Error('Unverified competitor');
          const urls = new Set(source.evidence.map((hit) => hit.url));
          if (![...competitor.evidence_urls, ...competitor.what_they_do_poorly.map((item) => item.source_ref),
            ...competitor.features_they_have_you_dont.map((item) => item.source_ref)].every((url) => urls.has(url))) {
            throw new Error('Unverified competitor evidence');
          }
          competitor.website_url = source.website_url;
          domains.add(source.domain);
        }
        if (!matrix.competitors.length) throw new Error('Comparison has no supported competitors');
        output = matrix;
      }
    }
  } catch {
    const { data: previous, error: readError } = await admin.from('project_block_payloads').select('block_key').eq('project_id', projectId).eq('block_key', key).maybeSingle();
    if (readError) throw readError;
    const { error } = await admin.from('project_blocks').update({
      status: previous ? 'partial' : 'failed', generation_ms: Date.now() - started, updated_at: new Date().toISOString(),
    }).eq('project_id', projectId).eq('block_key', key);
    if (error) throw error;
    const warning = definition.short + ' could not be generated.';
    await emitTelemetry(projectId, key + '.failed', 'warning', warning, progress);
    return { warning, output: null };
  }

  const { error } = await admin.rpc('save_project_report_block', {
    p_project_id: projectId, p_block_key: key, p_output: output, p_model: modelId,
    p_duration: Date.now() - started, p_source_type: context.source_type,
    p_scan_request_id: scanRequestId ?? null,
  });
  if (error) throw error;
  if (key === 'block_04_gaps_diff') {
    const copy = Block04GapsDiffSchema.parse(output);
    const { error: copyError } = await admin.from('copy_audits').update({
      score_breakdown: copy.score_breakdown ?? null,
      psychological_angle: copy.psychological_angle ?? null,
    }).eq('project_id', projectId).eq('source_type', context.source_type);
    if (copyError) throw copyError;
  }
  await emitTelemetry(projectId, key + '.ready', 'block_unlock', definition.short + ' ready', progress, undefined, key);
  return { warning: null, output };
}
