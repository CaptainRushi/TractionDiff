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

const ProjectIdSchema = z.string().uuid();
const UserIdSchema = z.string().trim().min(1).max(128).refine((value) => !value.includes(' '), 'INVALID_USER_ID');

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
      total: z.number().int().positive(),
      currency: z.string().length(3),
      first_order_item: z.object({ product_id: z.union([z.number().int(), z.string()]) }),
    }),
  }),
});

const StripeSchema = z.object({
  id: z.string().min(1),
  type: z.string(),
  data: z.object({
    object: z.object({
      id: z.string().min(1),
      amount_total: z.number().int().positive(),
      currency: z.string().length(3),
      payment_status: z.literal('paid'),
      payment_link: z.string(),
      client_reference_id: z.string(),
    }),
  }),
});

function parseLemon(rawBody: string): PaymentEvent | null {
  const parsed = LemonSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) return null;
  const { meta, data } = parsed.data;
  if (meta.event_name !== 'order_created') return null;
  if (data.attributes.status !== 'paid') return null;
  if (String(data.attributes.first_order_item.product_id) !== process.env.PAYMENT_PRODUCT_ID) return null;

  const userId = UserIdSchema.safeParse(meta.custom_data?.user_id);
  const projectId = ProjectIdSchema.safeParse(meta.custom_data?.project_id);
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
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(parsed.data.type)) return null;
  if (data.object.payment_link !== process.env.PAYMENT_PRODUCT_ID) return null;

  const separator = data.object.client_reference_id.lastIndexOf('_');
  if (separator <= 0) return null;
  const account = data.object.client_reference_id.slice(0, separator);
  const project = data.object.client_reference_id.slice(separator + 1);
  const userId = UserIdSchema.safeParse(account);
  const projectId = ProjectIdSchema.safeParse(project);
  if (!userId.success || !projectId.success) return null;

  return {
    provider: 'stripe',
    providerEventId: parsed.data.id,
    userId: userId.data,
    projectId: projectId.data,
    amountCents: data.object.amount_total,
    currency: data.object.currency,
    productKey: 'validation_pass',
  };
}

function verifyStripe(rawBody: string, signature: string, secret: string): boolean {
  const parts = signature.split(',').map((part) => part.trim());
  const timestamp = Number(parts.find((part) => part.startsWith('t='))?.slice(2));
  if (!Number.isSafeInteger(timestamp)) return false;
  // Five-minute tolerance: an old signed body cannot be replayed forever.
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;
  const digest = hmac(secret, `${timestamp}.${rawBody}`);
  return parts.some((part) => part.startsWith('v1=') && safeEqual(digest, part.slice(3)));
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
  const selected = provider();
  const url = base ? URL.parse(base) : null;
  if (!selected || !process.env.PAYMENT_PRODUCT_ID || url?.protocol !== 'https:' || url.username || url.password) return null;
  if (selected === 'stripe') {
    url.searchParams.set('client_reference_id', `${args.userId}_${args.projectId}`);
    if (args.email) url.searchParams.set('prefilled_email', args.email);
  } else {
    url.searchParams.set('checkout[custom][user_id]', args.userId);
    url.searchParams.set('checkout[custom][project_id]', args.projectId);
    if (args.email) url.searchParams.set('checkout[email]', args.email);
  }
  return url.href;
}
