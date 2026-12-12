import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST } from './route';

const { record, send, after, revalidatePath } = vi.hoisted(() => ({
  record: vi.fn(), send: vi.fn(), after: vi.fn(), revalidatePath: vi.fn(),
}));
vi.mock('@/lib/supabase/admin', () => ({ recordValidationPayment: record }));
vi.mock('@/lib/inngest/client', () => ({ inngest: { send } }));
vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('next/server', () => ({ after }));

const secret = 'unit-test-signing-secret';
const projectId = '11111111-1111-4111-8111-111111111111';
const userId = '22222222-2222-4222-8222-222222222222';
const body = JSON.stringify({
  meta: { event_name: 'order_created', custom_data: { project_id: projectId, user_id: userId } },
  data: { id: 'fixture-order', attributes: { status: 'paid', total: 2900, currency: 'USD', first_order_item: { product_id: 1 } } },
});
const signature = createHmac('sha256', secret).update(body).digest('hex');
const request = (value: string) => new Request('https://example.com/api/webhooks/payments', { method: 'POST', body, headers: { 'x-signature': value } });

beforeEach(() => {
  vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
  vi.stubEnv('PAYMENT_PRODUCT_ID', '1');
  vi.stubEnv('PAYMENT_WEBHOOK_SECRET', secret);
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

it('rejects forged signatures before a database call', async () => {
  expect((await POST(request('forged'))).status).toBe(400);
  expect(record).not.toHaveBeenCalled();
});

it('acknowledges a signed replay with the same receipt job id', async () => {
  record.mockResolvedValueOnce({ data: 'inserted' }).mockResolvedValueOnce({ data: 'duplicate' });
  const first = await POST(request(signature));
  const replay = await POST(request(signature));
  expect(first.status).toBe(200);
  expect(await first.json()).toEqual({ received: true, duplicate: false });
  expect(replay.status).toBe(200);
  expect(await replay.json()).toEqual({ received: true, duplicate: true });
  for (const [notify] of after.mock.calls) await notify();
  expect(send.mock.calls.map(([job]) => job.id)).toEqual(['receipt:lemonsqueezy:fixture-order', 'receipt:lemonsqueezy:fixture-order']);
});
