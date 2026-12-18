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
});
export const RadarTeaserSchema = z.object({
  id: z.string(),
  platform: z.string(),
  community_name: z.string().nullable(),
  signal_type: z.string(),
  pain_intent_score: z.number(),
  locked: z.literal(true),
});
export const ReportSnapshotSchema = z.object({
  project: z.object({ id: z.string(), name: z.string(), live_url: z.string().nullable(), github_repo: z.string().nullable(),
    scan_status: z.enum(['pending', 'scanning', 'ready', 'failed']), scan_error: z.string().nullable(),
    scan_warnings: z.array(z.string()), scan_completed_at: z.string().nullable(),
    scan_started_at: z.string().nullable().optional(), created_at: z.string().nullable().optional(),
  }),
  paid: z.boolean(),
  blocks: z.array(BlockViewSchema),
  radar: z.array(RadarCardSchema),
  teasers: z.array(RadarTeaserSchema).default([]),
  hiddenCount: z.number().int().nonnegative().default(0),
});
export type ReportSnapshot = z.infer<typeof ReportSnapshotSchema>;
