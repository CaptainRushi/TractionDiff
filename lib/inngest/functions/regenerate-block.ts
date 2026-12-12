import { z } from 'zod';
import { BlockKeySchema } from '@/lib/ai/schemas';
import { inngest } from '@/lib/inngest/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { generateAndSaveBlock, SavedContextSchema } from './project-blocks';

const Input = z.object({ requestId: z.string().uuid(), projectId: z.string().uuid(), userId: z.string().uuid(), blockKey: BlockKeySchema });

export const regenerateBlock = inngest.createFunction({
  id: 'tractiondiff-regenerate-block', triggers: [{ event: 'tractiondiff/block.regenerate' }],
  idempotency: 'event.data.requestId', concurrency: [{ limit: 1, key: 'event.data.projectId' }], retries: 2,
  onFailure: async ({ event }) => {
    const input = Input.safeParse(event.data.event.data);
    if (!input.success) return;
    const admin = createAdminClient();
    const { data: payload } = await admin.from('project_block_payloads').select('block_key').eq('project_id', input.data.projectId).eq('block_key', input.data.blockKey).maybeSingle();
    const { error } = await admin.from('project_blocks').update({ status: payload ? 'partial' : 'failed', updated_at: new Date().toISOString() }).eq('project_id', input.data.projectId).eq('block_key', input.data.blockKey);
    if (error) throw new Error(error.message);
  },
}, async ({ event, step }) => {
  const input = Input.parse(event.data);
  const context = await step.run('load-authorized-request', async () => {
    const admin = createAdminClient();
    const { data: request, error } = await admin.from('block_regeneration_requests').select('id').eq('id', input.requestId).eq('project_id', input.projectId).eq('user_id', input.userId).eq('block_key', input.blockKey).single();
    if (error || !request) throw new Error('Regeneration request not found');
    const { data } = await admin.from('project_scan_context').select('evidence').eq('project_id', input.projectId).single();
    if (!data) throw new Error('Scan context not found');
    const context = SavedContextSchema.parse(data.evidence);
    // Source excerpts are kept out of the scan's own prompts but restored for regeneration.
    return { ...context, evidence: context.source_excerpts ? `${context.evidence}\n\n${context.source_excerpts}` : context.evidence };
  });
  return step.run('regenerate', () => generateAndSaveBlock(input.projectId, input.blockKey, context));
});
