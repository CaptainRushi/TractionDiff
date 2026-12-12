import type { SupabaseClient } from '@supabase/supabase-js';
import { BLOCK_SCHEMAS } from '@/lib/ai/schemas';
import { ReportSnapshotSchema, type BlockView } from './view';
import { BLOCKS } from './catalog';
import { hasValidationPass } from '@/lib/entitlements/check';
import { redactRadar } from '@/lib/entitlements/redact';
import { LIMITS } from '@/lib/config/limits';
import type { Database, Json } from '@/lib/supabase/types';
import { radarWindowStart } from '@/lib/radar/recency';
import { IntakeSchema } from '@/lib/intake/questions';

export async function getRadarTeasers(supabase: SupabaseClient<Database>, projectId: string) {
  const { data, error } = await supabase.rpc('free_radar_teasers', { p_project_id: projectId });
  if (error) throw error;
  return {
    signals: (data ?? []).map(({ id, platform, community_name, signal_type, pain_intent_score }) => ({
      id, platform, community_name, signal_type, pain_intent_score, locked: true as const,
    })),
    hiddenCount: data?.[0]?.hidden_count ?? 0,
  };
}

export function redactBlocks(metadata: Database['public']['Tables']['project_blocks']['Row'][], payloads: { block_key: string; payload: Json }[], paid: boolean): BlockView[] {
  return BLOCKS.map((block) => {
    const row = metadata.find((item) => item.block_key === block.key);
    const raw = payloads.find((item) => item.block_key === block.key);
    const locked = block.premium && !paid;
    const parsed = !locked && raw ? BLOCK_SCHEMAS[block.key].safeParse(raw.payload) : null;
    return {
      key: block.key, title: block.title, premium: block.premium, locked,
      status: parsed && !parsed.success ? 'failed' : row?.status ?? 'pending',
      payload: parsed?.success ? parsed.data : null, updated_at: row?.updated_at ?? null,
    };
  });
}

export async function readReport(supabase: SupabaseClient<Database>, projectId: string) {
  const { data: project, error } = await supabase.from('projects')
    .select('id,name,live_url,github_repo,scan_status,scan_error,scan_warnings,scan_completed_at,overall_score').eq('id', projectId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!project) return null;
  const [paid, metadata, payloads, signals, intake] = await Promise.all([
    hasValidationPass(supabase, projectId),
    supabase.from('project_blocks').select('*').eq('project_id', projectId),
    supabase.from('project_block_payloads').select('block_key,payload').eq('project_id', projectId),
    supabase.from('radar_signals').select('*').eq('project_id', projectId).gte('published_at', radarWindowStart())
      .order('pain_intent_score', { ascending: false }).order('id').limit(LIMITS.MAX_RADAR_SIGNALS_STORED),
    supabase.from('project_intake_answers').select('*').eq('project_id', projectId).maybeSingle(),
  ]);
  for (const result of [metadata, payloads, signals, intake]) if (result.error) throw new Error(result.error.message);
  const recent = signals.data ?? [];
  // RLS independently restricts free users to one full proof thread.
  const cards = redactRadar(paid ? recent : recent.slice(0, 1), true).cards;
  const teasers = paid ? { signals: [], hiddenCount: 0 } : await getRadarTeasers(supabase, projectId);
  const parsedIntake = IntakeSchema.safeParse(intake.data);
  return ReportSnapshotSchema.parse({ project, isPaid: paid, intake: parsedIntake.success ? parsedIntake.data : null,
    blocks: redactBlocks(metadata.data ?? [], payloads.data ?? [], paid),
    radar: { signals: [...cards, ...teasers.signals], hiddenCount: teasers.hiddenCount },
  });
}
