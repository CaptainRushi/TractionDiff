import { describe, expect, it } from 'vitest';
import { auditReadyEmail, receiptEmail } from './resend';

describe('email builders', () => {
  it('escapes the project name in the audit-ready email', () => {
    const message = auditReadyEmail({
      projectName: '<script>alert(1)</script>',
      projectUrl: 'https://app.example.com/app/p/1',
    });
    expect(message.html).not.toContain('<script>');
    expect(message.html).toContain('&lt;script&gt;');
    expect(message.text).toContain('https://app.example.com/app/p/1');
  });

  it('formats the receipt amount and omits report content', () => {
    const message = receiptEmail({
      projectUrl: 'https://app.example.com/app/p/1',
      amountCents: 2900,
      currency: 'USD',
    });
    expect(message.text).toContain('$29.00');
    expect(message.text).toContain('https://app.example.com/app/p/1');
    expect(message.text.toLowerCase()).not.toContain('source');
  });
});
