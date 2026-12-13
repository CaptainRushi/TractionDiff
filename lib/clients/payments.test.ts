import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCheckoutUrl, verifyWebhook } from './payments';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const PROJECT_ID = '22222222-2222-4222-8222-222222222222';
const SECRET = 'test-webhook-secret';

const lemonBody = JSON.stringify({
  meta: {
    event_name: 'order_created',
    custom_data: { user_id: USER_ID, project_id: PROJECT_ID },
  },
  data: {
    id: 'order_123',
    type: 'orders',
    attributes: { status: 'paid', total: 2900, currency: 'USD', first_order_item: { product_id: 123 } },
  },
});

const lemonSignature = createHmac('sha256', SECRET).update(lemonBody).digest('hex');

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('verifyWebhook (lemonsqueezy)', () => {
  beforeEach(() => vi.stubEnv('PAYMENT_PRODUCT_ID', '123'));
  it('accepts a valid signature and returns the payment event', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    expect(verifyWebhook(lemonBody, lemonSignature)).toMatchObject({
      provider: 'lemonsqueezy',
      providerEventId: 'order_123',
      userId: USER_ID,
      projectId: PROJECT_ID,
      amountCents: 2900,
      currency: 'USD',
      productKey: 'validation_pass',
    });
  });

  it('rejects a bad signature', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    expect(verifyWebhook(lemonBody, 'deadbeef')).toBeNull();
  });

  it('rejects a tampered body', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const tampered = lemonBody.replace('2900', '100');
    expect(verifyWebhook(tampered, lemonSignature)).toBeNull();
  });

  it('ignores non-order events', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const body = lemonBody.replace('order_created', 'subscription_created');
    const signature = createHmac('sha256', SECRET).update(body).digest('hex');
    expect(verifyWebhook(body, signature)).toBeNull();
  });

  it('rejects an unpaid order', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const body = lemonBody.replace('"paid"', '"pending"');
    const signature = createHmac('sha256', SECRET).update(body).digest('hex');
    expect(verifyWebhook(body, signature)).toBeNull();
  });

  it('rejects a signed order for another product', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('PAYMENT_PRODUCT_ID', '999');
    expect(verifyWebhook(lemonBody, lemonSignature)).toBeNull();
  });

  it('rejects missing or invalid metadata', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const body = lemonBody.replace(PROJECT_ID, 'not-a-uuid');
    const signature = createHmac('sha256', SECRET).update(body).digest('hex');
    expect(verifyWebhook(body, signature)).toBeNull();
  });
});

describe('verifyWebhook (stripe)', () => {
  beforeEach(() => vi.stubEnv('PAYMENT_PRODUCT_ID', 'plink_validation'));
  const stripeBody = JSON.stringify({
    id: 'evt_1',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_1',
        amount_total: 2900,
        currency: 'usd',
        payment_status: 'paid', payment_link: 'plink_validation', client_reference_id: `${USER_ID}_${PROJECT_ID}`,
      },
    },
  });

  const sign = (timestamp: number) =>
    `t=${timestamp},v1=${createHmac('sha256', SECRET).update(`${timestamp}.${stripeBody}`).digest('hex')}`;

  it('accepts a fresh valid signature', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const timestamp = Math.floor(Date.now() / 1000);
    expect(verifyWebhook(stripeBody, sign(timestamp))).toMatchObject({
      provider: 'stripe',
      providerEventId: 'evt_1',
      userId: USER_ID,
      projectId: PROJECT_ID,
      amountCents: 2900,
      productKey: 'validation_pass',
    });
  });

  it('rejects an old timestamp', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const timestamp = Math.floor(Date.now() / 1000) - 60 * 60;
    expect(verifyWebhook(stripeBody, sign(timestamp))).toBeNull();
  });

  it('supports Clerk user IDs containing underscores in client_reference_id', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', SECRET);
    const clerkUserId = 'user_2abcXYZ123';
    const body = stripeBody.replace(`${USER_ID}_${PROJECT_ID}`, `${clerkUserId}_${PROJECT_ID}`);
    const timestamp = Math.floor(Date.now() / 1000);
    const sig = `t=${timestamp},v1=${createHmac('sha256', SECRET).update(`${timestamp}.${body}`).digest('hex')}`;
    expect(verifyWebhook(body, sig)).toMatchObject({
      provider: 'stripe',
      userId: clerkUserId,
      projectId: PROJECT_ID,
    });
  });
});

describe('buildCheckoutUrl', () => {
  it('adds trusted metadata to the hosted checkout link', () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'lemonsqueezy');
    vi.stubEnv('PAYMENT_CHECKOUT_URL', 'https://store.lemonsqueezy.com/checkout/buy/abc');
    vi.stubEnv('PAYMENT_PRODUCT_ID', '123');
    const url = new URL(
      buildCheckoutUrl({ userId: USER_ID, projectId: PROJECT_ID, email: 'buyer@example.com' }) ?? '',
    );
    expect(url.searchParams.get('checkout[custom][user_id]')).toBe(USER_ID);
    expect(url.searchParams.get('checkout[custom][project_id]')).toBe(PROJECT_ID);
    expect(url.searchParams.get('checkout[email]')).toBe('buyer@example.com');
  });

  it('returns null when checkout is not configured', () => {
    vi.stubEnv('PAYMENT_CHECKOUT_URL', '');
    expect(buildCheckoutUrl({ userId: USER_ID, projectId: PROJECT_ID, email: 'a@b.c' })).toBeNull();
  });
});
