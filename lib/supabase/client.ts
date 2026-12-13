import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

export function createClient(getToken?: () => Promise<string | null>) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }
  return createSupabaseClient<Database>(url, key, {
    accessToken: getToken ? async () => (await getToken()) ?? null : undefined,
  });
}
