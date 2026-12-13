import { z } from 'zod';
import { getUserEmailById } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/clients/posthog';
import { receiptEmail, sendEmail } from '@/lib/clients/resend';
import { inngest } from '@/lib/inngest/client';
import { createAdminClient } from '@/lib/supabase/admin';

export const sendPaymentReceipt = inngest.createFunction({
  id: 'send-payment-receipt', triggers: [{ event: 'tractiondiff/payment.recorded' }],
  idempotency: 'event.data.providerEventId',
  retries: 2,
}, async ({ event, step }) => {
  const input = z.object({ projectId: z.uuid(), userId: z.string().min(1), providerEventId: z.string().min(1) }).parse(event.data);
  return step.run('send-receipt', async () => {
    const admin = createAdminClient();
    const { data: payment, error } = await admin.from('payments').select('provider,amount_cents,currency')
      .eq('provider_event_id', input.providerEventId).eq('project_id', input.projectId)
      .eq('user_id', input.userId).eq('product_key', 'validation_pass').maybeSingle();
    if (error) throw error;
    if (!payment) return { sent: false };
    const email = await getUserEmailById(input.userId);
    const sent = email ? await sendEmail({
      to: email, ...receiptEmail({
        projectUrl: new URL('/app/p/' + input.projectId, process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').href,
        amountCents: payment.amount_cents, currency: payment.currency,
      }), idempotencyKey: 'receipt-' + input.providerEventId,
    }) : false;
    await captureServerEvent(input.userId, 'paid', { projectId: input.projectId, provider: payment.provider });
    return { sent };
  });
});
