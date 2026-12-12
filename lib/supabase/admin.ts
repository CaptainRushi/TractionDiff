import 'server-only';

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';
import type { PaymentEvent } from '@/lib/clients/payments';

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

export async function deleteAccount(userId: string) {
  return createAdminClient().auth.admin.deleteUser(userId);
}
