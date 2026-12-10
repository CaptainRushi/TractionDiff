import { revalidatePath } from 'next/cache';
import { verifyWebhook } from '@/lib/clients/payments';
import { captureServerEvent } from '@/lib/clients/posthog';
import { receiptEmail, sendEmail } from '@/lib/clients/resend';
import { logEvent } from '@/lib/observability/log';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  // Raw body first: signature verification needs the exact bytes.
  const rawBody = await request.text();
  const signature =
    request.headers.get('x-signature') ?? request.headers.get('stripe-signature');
  const event = verifyWebhook(rawBody, signature);
  if (!event) return Response.json({ error: 'INVALID_WEBHOOK' }, { status: 400 });

  const admin = createAdminClient();

  // Metadata is signed but still untrusted: the project must belong to the paying user.
  const { data: project } = await admin
    .from('projects')
    .select('user_id')
    .eq('id', event.projectId)
    .maybeSingle();
  if (!project || project.user_id !== event.userId) {
    return Response.json({ error: 'INVALID_WEBHOOK' }, { status: 400 });
  }

  let duplicate = false;
  const { data: existing } = await admin
    .from('payments')
    .select('id')
    .eq('provider_event_id', event.providerEventId)
    .maybeSingle();

  if (existing) {
    duplicate = true;
  } else {
    const { error } = await admin.from('payments').insert({
      user_id: event.userId,
      project_id: event.projectId,
      provider: event.provider,
      provider_event_id: event.providerEventId,
      amount_cents: event.amountCents,
      currency: event.currency,
      product_key: event.productKey,
    });
    if (error) {
      // A concurrent duplicate delivery loses the unique race; treat it as a replay.
      if (error.code === '23505') duplicate = true;
      else return Response.json({ error: 'PAYMENT_WRITE_FAILED' }, { status: 500 });
    }
  }

  // Idempotent and repeated on replay, so a half-finished earlier delivery heals.
  const { error: entitlementError } = await admin.from('entitlements').upsert(
    { user_id: event.userId, project_id: event.projectId, tier: 'validation_pass' },
    { onConflict: 'user_id,project_id,tier' },
  );
  if (entitlementError) {
    return Response.json({ error: 'ENTITLEMENT_WRITE_FAILED' }, { status: 500 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const projectUrl = `${appUrl}/app/p/${event.projectId}`;

  const { data: userData } = await admin.auth.admin.getUserById(event.userId);
  const email = userData.user?.email;
  if (email) {
    await sendEmail({
      to: email,
      ...receiptEmail({
        projectUrl,
        amountCents: event.amountCents,
        currency: event.currency,
      }),
      idempotencyKey: `receipt-${event.providerEventId}`,
    });
  }

  await captureServerEvent(event.userId, 'paid', {
    projectId: event.projectId,
    provider: event.provider,
  });

  logEvent('info', 'payment.webhook', {
    provider: event.provider,
    duplicate,
    projectId: event.projectId,
  });

  revalidatePath(`/app/p/${event.projectId}`);
  return Response.json({ received: true, duplicate });
}
