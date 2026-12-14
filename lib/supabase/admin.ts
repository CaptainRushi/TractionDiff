import 'server-only';

import { clerkClient } from '@clerk/nextjs/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { isClerkConfigured } from '@/lib/auth/session';
import type { Database } from './types';
import type { PaymentEvent } from '@/lib/clients/payments';

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function recordValidationPayment(event: PaymentEvent) {
  return createAdminClient().rpc('record_validation_payment', {
    p_project_id: event.projectId, p_user_id: event.userId, p_provider: event.provider,
    p_event_id: event.providerEventId, p_amount: event.amountCents, p_currency: event.currency,
  });
}

export async function deleteAccount(userId: string): Promise<{ error: Error | null }> {
  try {
    const admin = createAdminClient();
    const tables = [
      'projects',
      'user_integrations',
      'entitlements',
      'payments',
      'project_scan_requests',
      'block_regeneration_requests',
    ] as const;
    for (const table of tables) {
      const { error } = await admin.from(table).delete().eq('user_id', userId);
      if (error) return { error: new Error(error.message) };
    }
    if (isClerkConfigured()) {
      const client = await clerkClient();
      await client.users.deleteUser(userId);
    }
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err : new Error('Failed to delete account') };
  }
}

export async function readUnlockedReportRows(projectId: string, maxSignals: number) {
  const admin = createAdminClient();
  const [payloads, signals] = await Promise.all([
    admin.from('project_block_payloads').select('block_key,payload').eq('project_id', projectId),
    admin
      .from('radar_signals')
      .select('*')
      .eq('project_id', projectId)
      .order('pain_intent_score', { ascending: false })
      .limit(maxSignals),
  ]);
  return { payloads, signals };
}

export async function readUnlockedLegacyRows(projectId: string, sinceIso: string) {
  const admin = createAdminClient();
  const [audits, guardrails, radarRows] = await Promise.all([
    admin
      .from('copy_audits')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(1),
    admin.from('channel_guardrails').select('*').eq('project_id', projectId).maybeSingle(),
    admin
      .from('radar_signals')
      .select('*')
      .eq('project_id', projectId)
      .gte('published_at', sinceIso)
      .order('pain_intent_score', { ascending: false })
      .limit(50),
  ]);
  return { audits, guardrails, radarRows };
}

export async function reserveDevRegeneration(projectId: string, userId: string, blockKey: string) {
  // Count and insert are serialized in the database: concurrent bypass requests
  // must not exceed the same 3-per-day cap as request_block_regeneration.
  const { data, error } = await createAdminClient().rpc('reserve_dev_regeneration', {
    p_project_id: projectId,
    p_user_id: userId,
    p_block_key: blockKey,
  });
  if (error?.message === 'Daily regeneration limit reached') {
    return { error: 'Daily regeneration limit reached' as const, requestId: null };
  }
  if (error || !data) return { error: 'Could not reserve regeneration' as const, requestId: null };
  return { error: null, requestId: data };
}
