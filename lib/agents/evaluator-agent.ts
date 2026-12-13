import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { Block01XRaySchema, Block02Audit100Schema, EvaluatorOutputSchema } from '@/lib/ai/schemas';
import { validateGuardrails } from '@/lib/ai/guardrails';
import { LIMITS } from '@/lib/config/limits';
import { type AgentJob, runSpecializedAgent, verifyBlock } from './runtime';
import { untrusted } from './tools';

export function evaluatePlatform(job: AgentJob, readRepo: (path: string) => Promise<{ path: string; content: string } | null>) {
  const manifest = job.context.repo_manifest ?? [];
  const relevant = manifest.filter((path) => /auth|billing|payment|stripe|checkout|pricing|permission/i.test(path)).slice(0, 50);
  const blocks = ['block_01_xray', 'block_02_audit_100'] as const;
  return runSpecializedAgent({
    job, blocks, name: 'evaluator_agent', model: MODELS.extract, critical: true, progress: 30,
    schema: EvaluatorOutputSchema,
    tools: manifest.length ? ['read_repo_artifact'] : undefined,
    maxSteps: LIMITS.MAX_AGENT_STEPS_EVAL,
    toolOptions: { repoManifest: manifest, repoArtifacts: job.context.repo_artifacts, readRepo },
    researchTask: 'Evaluate the target from collected evidence. Inspect up to two additional listed repo files when auth or billing is ambiguous. ' +
      untrusted('relevant repository manifest', JSON.stringify(relevant)),
    synthesisPrompt: ({ artifacts }) => 'Also return legacy channel_guardrails when evidence supports it.\n' +
      untrusted('extra repository artifacts', JSON.stringify([...artifacts.values()])),
    validate: (result, { artifacts }) => ({
      ...result,
      block_01_xray: Block01XRaySchema.parse(verifyBlock(blocks[0], result.block_01_xray, job, [...artifacts.keys()])),
      block_02_audit_100: Block02Audit100Schema.parse(verifyBlock(blocks[1], result.block_02_audit_100, job, [...artifacts.keys()])),
    }),
    persist: async (result, { save, research, warn }) => {
      if (!result) return null;
      const inventory = result.block_01_xray;
      const stack = new Map([...inventory.detected_stack, ...(job.context.detected_stack ?? [])].map((item) => [item.name.toLowerCase(), item]));
      inventory.detected_stack = [...stack.values()].slice(0, 20);
      await save(blocks[0], inventory);
      await save(blocks[1], result.block_02_audit_100);
      if (result.channel_guardrails) {
        const guardrails = validateGuardrails(result.channel_guardrails);
        const { error } = await job.db.from('channel_guardrails').upsert(
          { project_id: job.projectId, ...guardrails.valid }, { onConflict: 'project_id' });
        if (error) throw error;
        if (guardrails.issues.length) warn('Some channel guardrails failed validation.');
      } else warn('Channel guardrails could not be generated.');
      const artifacts = [...research.artifacts.values()];
      if (artifacts.length) {
        const { error } = await job.db.from('project_scan_context').upsert({
          project_id: job.projectId,
          evidence: { ...job.context, repo_artifacts: [...job.context.repo_artifacts ?? [], ...artifacts] },
        });
        if (error) throw error;
      }
      return { inventory, audit: result.block_02_audit_100, artifactRefs: [...research.artifacts.keys()] };
    },
  });
}
