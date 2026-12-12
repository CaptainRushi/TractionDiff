import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

// Server-side only: the report uses this to decide what it may render.
export async function hasValidationPass(
  supabase: SupabaseClient<Database>,
  projectId: string,
): Promise<boolean> {
  const { data, error } = await supabase.rpc('has_project_pass', { p_project_id: projectId });
  return !error && data === true;
}
