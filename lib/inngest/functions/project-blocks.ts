import { z } from 'zod';
import { MODELS } from '@/lib/ai/models';
import { runStructured } from '@/lib/ai/run';
import { Block01XRaySchema, BLOCK_SCHEMAS, type AnimationTypeSchema, type BlockKey } from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { BLOCK_SYSTEM, buildBlockPrompt } from '@/lib/blocks/prompts';
import { validateBlock } from '@/lib/blocks/validate';
import { createAdminClient } from '@/lib/supabase/admin';
import { recommendTools } from '@/lib/tools/catalog-engine';

export async function emitTelemetry(projectId: string, phase: string, animation: z.infer<typeof AnimationTypeSchema>, message: string, progress: number, artifact?: string, block?: BlockKey) {
  const { error } = await createAdminClient().from('scan_telemetry').insert({
    project_id: projectId, phase_code: phase, animation_type: animation, message,
    active_artifact: artifact ?? null, progress_pct: progress, unlocked_block_key: block ?? null,
  });
  if (error) throw new Error(error.message);
}

export const SavedContextSchema = z.object({
  evidence: z.string(), source_refs: z.array(z.string()), original_hero: z.string(),
});
export type SavedContext = z.infer<typeof SavedContextSchema>;

export async function generateAndSaveBlock(projectId: string, key: BlockKey, context: SavedContext) {
  const admin = createAdminClient();
  const definition = BLOCKS.find((item) => item.key === key)!;
  const started = Date.now();
  const { error: startError } = await admin.from('project_blocks').upsert({ project_id: projectId, block_key: key, status: 'running' });
  if (startError) throw new Error(startError.message);
  const { count, error: countError } = await admin.from('project_blocks').select('block_key', { count: 'exact', head: true }).eq('project_id', projectId).in('status', ['ready', 'partial', 'failed']);
  if (countError) throw new Error(countError.message);
  const progress = Math.floor(((count ?? 0) + 3) / (BLOCKS.length + 3) * 100);
  await emitTelemetry(projectId, key, definition.animation, `Preparing ${definition.short.toLowerCase()}`, progress);
  let output;
  let modelId = 'deterministic';
  try {
    if (key === 'block_10_tools_stack') {
      const { data } = await admin.from('project_block_payloads').select('payload').eq('project_id', projectId).eq('block_key', 'block_01_xray').maybeSingle();
      const parsed = Block01XRaySchema.safeParse(data?.payload);
      output = await recommendTools(admin, parsed.success ? parsed.data : null);
    } else {
      modelId = key === 'block_01_xray' || key === 'block_02_audit_100' ? MODELS.extract() : MODELS.copy();
      const generated = await runStructured({ modelId, schema: BLOCK_SCHEMAS[key], system: BLOCK_SYSTEM, prompt: buildBlockPrompt(key, context.evidence) });
      output = validateBlock(key, generated, context.source_refs, context.original_hero);
    }
  } catch {
    const { data: previous } = await admin.from('project_block_payloads').select('block_key').eq('project_id', projectId).eq('block_key', key).maybeSingle();
    const { error } = await admin.from('project_blocks').update({ status: previous ? 'partial' : 'failed', generation_ms: Date.now() - started, updated_at: new Date().toISOString() }).eq('project_id', projectId).eq('block_key', key);
    if (error) throw new Error(error.message);
    await emitTelemetry(projectId, `${key}.failed`, 'warning', `${definition.short} could not be refreshed. Other sections continue.`, Math.floor(((count ?? 0) + 4) / (BLOCKS.length + 3) * 100));
    return { warning: `${definition.short} could not be generated.`, output: null };
  }
  const { error: payloadError } = await admin.from('project_block_payloads').upsert({ project_id: projectId, block_key: key, payload: output });
  if (payloadError) throw new Error(payloadError.message);
  if (key === 'block_01_xray') {
    const inventory = Block01XRaySchema.parse(output);
    const { error: projectError } = await admin.from('projects').update({ product_summary: inventory.product_summary, micro_icps: inventory.micro_icps, radar_keywords: inventory.radar_keywords }).eq('id', projectId);
    if (projectError) throw new Error(projectError.message);
    const { error: deleteError } = await admin.from('project_features').delete().eq('project_id', projectId);
    if (deleteError) throw new Error(deleteError.message);
    const { error: featureError } = await admin.from('project_features').insert(inventory.features.map((feature) => ({ project_id: projectId, ...feature })));
    if (featureError) throw new Error(featureError.message);
  }
  const { error } = await admin.from('project_blocks').update({ status: 'ready', model_used: modelId, generation_ms: Date.now() - started, updated_at: new Date().toISOString() }).eq('project_id', projectId).eq('block_key', key);
  if (error) throw new Error(error.message);
  await emitTelemetry(projectId, `${key}.ready`, 'block_unlock', `${definition.short} ready`, Math.floor(((count ?? 0) + 4) / (BLOCKS.length + 3) * 100), undefined, key);
  return { warning: null, output };
}
