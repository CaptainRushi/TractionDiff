import { z } from 'zod';
import { BlockKeySchema } from '@/lib/ai/schemas';

export const BlockViewSchema = z.object({
  key: BlockKeySchema, title: z.string(), premium: z.boolean(), locked: z.boolean(),
  status: z.enum(['pending', 'running', 'ready', 'partial', 'failed']),
  payload: z.json().nullable(), updated_at: z.string().nullable(),
});
export type BlockView = z.infer<typeof BlockViewSchema>;
export const RadarCardSchema = z.object({
  id: z.string(), platform: z.string(), score: z.number(), status: z.string(),
  title: z.string().nullable(), createdAt: z.string(), publishedAt: z.string().nullable(),
  snippet: z.string().nullable(), matchedPain: z.string().nullable(), externalUrl: z.string().nullable(),
  publicReply: z.string().nullable(), dm: z.string().nullable(),
  locked: z.boolean().optional(), communityName: z.string().nullable().optional(), signalType: z.string().optional(),
  requestedFeature: z.string().nullable().optional(), communityRuleWarning: z.string().nullable().optional(),
});
const Teaser = z.object({ id: z.string(), platform: z.string(), community_name: z.string().nullable(), signal_type: z.string(), pain_intent_score: z.number(), locked: z.literal(true) });
export const ReportSnapshotSchema = z.object({
  project: z.object({ id: z.string(), name: z.string(), live_url: z.string().nullable(), github_repo: z.string().nullable(),
    scan_status: z.enum(['pending', 'scanning', 'ready', 'failed']), scan_error: z.string().nullable(),
    scan_warnings: z.array(z.string()), scan_completed_at: z.string().nullable(), overall_score: z.number().nullable().optional(),
  }),
  isPaid: z.boolean(), intake: z.json().nullable(), blocks: z.array(BlockViewSchema),
  radar: z.object({ signals: z.array(z.union([Teaser, RadarCardSchema])), hiddenCount: z.number().int().nonnegative() }),
});
export type ReportSnapshot = z.infer<typeof ReportSnapshotSchema>;
