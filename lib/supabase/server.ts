import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getClerkToken } from '@/lib/auth/session';
import type { Database } from './types';

function requirePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }
  return { url, key };
}

export async function createClient() {
  const initialToken = await getClerkToken();
  const { url, key } = requirePublicEnv();
  return createSupabaseClient<Database>(url, key, {
    accessToken: async () => initialToken ?? (await getClerkToken()),
  });
}
