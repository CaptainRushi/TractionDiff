import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyWebhook } from '@/lib/clients/payments';
import { inngest } from '@/lib/inngest/client';
import { logEvent } from '@/lib/observability/log';
import { recordValidationPayment } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get('x-signature') ?? request.headers.get('stripe-signature');
  const event = verifyWebhook(raw, signature);
  if (!event) return Response.json({ error: 'INVALID_WEBHOOK' }, { status: 400 });

  try {
    const { data, error } = await recordValidationPayment(event);
    if (error) throw error;
    if (data === 'invalid') return Response.json({ error: 'INVALID_WEBHOOK' }, { status: 400 });
    const duplicate = data === 'duplicate';
    after(async () => {
      try {
        await inngest.send({
          id: 'receipt:' + event.provider + ':' + event.providerEventId,
          name: 'tractiondiff/payment.recorded',
          data: { projectId: event.projectId, userId: event.userId, providerEventId: event.providerEventId },
        });
      } catch { logEvent('warn', 'payment.receipt-not-queued', { provider: event.provider }); }
    });
    revalidatePath('/app/p/' + event.projectId);
    return Response.json({ received: true, duplicate });
  } catch {
    return Response.json({ error: 'PAYMENT_WRITE_FAILED' }, { status: 503 });
  }
}
