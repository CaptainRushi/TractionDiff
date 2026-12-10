import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

export type PaymentProvider = 'lemonsqueezy' | 'stripe';

export interface PaymentEvent {
  provider: PaymentProvider;
  providerEventId: string;
  userId: string;
  projectId: string;
  amountCents: number;
  currency: string;
  productKey: string;
}

function provider(): PaymentProvider | null {
  const value = process.env.PAYMENT_PROVIDER;
  return value === 'lemonsqueezy' || value === 'stripe' ? value : null;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function hmac(secret: string, payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

const IdSchema = z.string().uuid();

const LemonSchema = z.object({
  meta: z.object({
    event_name: z.string(),
    custom_data: z
      .object({ user_id: z.string().optional(), project_id: z.string().optional() })
      .optional(),
  }),
  data: z.object({
    id: z.string().min(1),
    attributes: z.object({
      status: z.string().optional(),
      total: z.number().int(),
      currency: z.string().min(1),
    }),
  }),
});

const StripeSchema = z.object({
  id: z.string().min(1),
  type: z.string(),
  data: z.object({
    object: z.object({
      id: z.string().min(1),
      amount_total: z.number().int().nullable().optional(),
      currency: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    }),
  }),
});

function parseLemon(rawBody: string): PaymentEvent | null {
  const parsed = LemonSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) return null;
  const { meta, data } = parsed.data;
  if (meta.event_name !== 'order_created') return null;
  if (data.attributes.status !== 'paid') return null;

  const userId = IdSchema.safeParse(meta.custom_data?.user_id);
  const projectId = IdSchema.safeParse(meta.custom_data?.project_id);
  if (!userId.success || !projectId.success) return null;

  return {
    provider: 'lemonsqueezy',
    providerEventId: data.id,
    userId: userId.data,
    projectId: projectId.data,
    amountCents: data.attributes.total,
    currency: data.attributes.currency,
    productKey: 'validation_pass',
  };
}

function parseStripe(rawBody: string): PaymentEvent | null {
  const parsed = StripeSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) return null;
  const { data } = parsed.data;
  if (parsed.data.type !== 'checkout.session.completed') return null;

  const userId = IdSchema.safeParse(data.object.metadata?.user_id);
  const projectId = IdSchema.safeParse(data.object.metadata?.project_id);
  if (!userId.success || !projectId.success) return null;
  if (!data.object.amount_total) return null;

  return {
    provider: 'stripe',
    providerEventId: parsed.data.id,
    userId: userId.data,
    projectId: projectId.data,
    amountCents: data.object.amount_total,
    currency: data.object.currency ?? 'usd',
    productKey: data.object.metadata?.product_key ?? 'validation_pass',
  };
}

function verifyStripe(rawBody: string, signature: string, secret: string): boolean {
  const parts = Object.fromEntries(
    signature.split(',').map((part) => {
      const [key, ...rest] = part.split('=');
      return [key, rest.join('=')];
    }),
  );
  const timestamp = Number(parts.t);
  const expected = parts.v1;
  if (!Number.isFinite(timestamp) || !expected) return false;
  // Five-minute tolerance: an old signed body cannot be replayed forever.
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;
  return safeEqual(hmac(secret, `${timestamp}.${rawBody}`), expected);
}

// Verifies first, parses second. Returns null for anything that is not a paid validation pass.
export function verifyWebhook(rawBody: string, signature: string | null): PaymentEvent | null {
  const selected = provider();
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!selected || !secret || !signature) return null;

  const valid =
    selected === 'lemonsqueezy'
      ? safeEqual(hmac(secret, rawBody), signature)
      : verifyStripe(rawBody, signature, secret);
  if (!valid) return null;

  try {
    return selected === 'lemonsqueezy' ? parseLemon(rawBody) : parseStripe(rawBody);
  } catch {
    return null;
  }
}

export function buildCheckoutUrl(args: {
  userId: string;
  projectId: string;
  email: string;
}): string | null {
  const base = process.env.PAYMENT_CHECKOUT_URL;
  if (!base) return null;
  if (provider() !== 'lemonsqueezy') return null;

  const url = new URL(base);
  url.searchParams.set('checkout[custom][user_id]', args.userId);
  url.searchParams.set('checkout[custom][project_id]', args.projectId);
  url.searchParams.set('checkout[email]', args.email);
  return url.toString();
}
