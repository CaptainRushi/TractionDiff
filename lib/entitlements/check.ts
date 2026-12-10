import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

// Server-side only: the report uses this to decide what it may render.
export async function hasValidationPass(
  supabase: SupabaseClient<Database>,
  projectId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('entitlements')
    .select('expires_at')
    .eq('project_id', projectId)
    .eq('tier', 'validation_pass')
    .limit(1);
  if (error || !data?.length) return false;

  const expiresAt = data[0].expires_at;
  return !expiresAt || new Date(expiresAt).getTime() > Date.now();
}
