import { Resend } from 'resend';
import { logEvent } from '@/lib/observability/log';

export class EmailError extends Error {}

function client(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new EmailError('Missing RESEND_API_KEY');
  return new Resend(apiKey);
}

function from(): string {
  return process.env.RESEND_FROM_EMAIL ?? 'TractionDiff <audit@example.com>';
}

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  idempotencyKey?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function auditReadyEmail(input: { projectName: string; projectUrl: string }): Omit<EmailMessage, 'to'> {
  const name = input.projectName;
  return {
    subject: `Your TractionDiff report for ${name} is ready`,
    text: `Your report for ${name} is ready: ${input.projectUrl}`,
    html: `<p>Your report for <strong>${escapeHtml(name)}</strong> is ready.</p><p><a href="${escapeHtml(input.projectUrl)}">Open the report</a></p>`,
  };
}

export function receiptEmail(input: {
  projectUrl: string;
  amountCents: number;
  currency: string;
}): Omit<EmailMessage, 'to'> {
  const amount = `$${(input.amountCents / 100).toFixed(2)} ${input.currency.toUpperCase()}`;
  return {
    subject: 'Your TractionDiff Validation Pass receipt',
    text: `Thanks for buying the TractionDiff Validation Pass (${amount}). Your report is unlocked: ${input.projectUrl}`,
    html: `<p>Thanks for buying the TractionDiff Validation Pass (<strong>${escapeHtml(amount)}</strong>).</p><p>Your report is unlocked: <a href="${escapeHtml(input.projectUrl)}">open it</a></p>`,
  };
}

// Never throws: a lost email must not fail a scan or a webhook.
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  try {
    const { error } = await client().emails.send(
      {
        from: from(),
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      },
      message.idempotencyKey
        ? { headers: { 'Idempotency-Key': message.idempotencyKey } }
        : undefined,
    );
    if (error) throw new EmailError(error.message);
    return true;
  } catch {
    // No recipient, provider message or template content in the log line.
    logEvent('warn', 'email.failed', { provider: 'resend' });
    return false;
  }
}
