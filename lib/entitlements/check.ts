import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

export function isPaymentBypassed(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.DISABLE_PAYMENT_GATE === 'true';
}

// Server-side only: unlocks all report blocks & radar leads during development or when opted in.
export async function hasValidationPass(
  supabase: SupabaseClient<Database>,
  projectId: string,
): Promise<boolean> {
  if (isPaymentBypassed()) return true;
  const { data, error } = await supabase.rpc('has_project_pass', { p_project_id: projectId });
  return !error && data === true;
}
