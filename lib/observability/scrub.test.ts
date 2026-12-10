import { describe, expect, it } from 'vitest';
import { scrubSentryEvent } from './scrub';

describe('scrubSentryEvent', () => {
  it('drops the request, cookies and headers', () => {
    const event = scrubSentryEvent({
      message: 'boom',
      request: { headers: { cookie: 'session=secret' }, data: { password: 'x' } },
    });
    expect(event.request).toBeUndefined();
  });

  it('keeps only the user id', () => {
    const event = scrubSentryEvent({
      user: { id: 'user-1', email: 'buyer@example.com', username: 'buyer' },
    });
    expect(event.user).toEqual({ id: 'user-1' });
  });

  it('drops extra data and unknown contexts', () => {
    const event = scrubSentryEvent({
      extra: { repo_content: 'SECRET SOURCE', prompt: 'SECRET PROMPT' },
      contexts: {
        runtime: { name: 'node', version: '20' },
        custom: { source: 'SECRET CONTEXT' },
      },
    });
    expect(event.extra).toBeUndefined();
    expect(event.contexts).toEqual({ runtime: { name: 'node', version: '20' } });
    expect(JSON.stringify(event)).not.toContain('SECRET');
  });

  it('redacts secrets in messages, exceptions and breadcrumbs', () => {
    const event = scrubSentryEvent({
      message: 'failed with sk-abcdefghijklmnopqrstuvwxyz',
      exception: { values: [{ value: 'token=ghp_abcdefghijklmnopqrstuvwxyz' }] },
      breadcrumbs: [{ message: 'api key: sk-abcdefghijklmnopqrstuvwxyz', data: { body: 'SECRET' } }],
    });
    expect(event.message).toContain('[REDACTED SECRET]');
    expect(event.exception?.values?.[0].value).toContain('[REDACTED SECRET]');
    expect(event.breadcrumbs?.[0].message).toContain('[REDACTED SECRET]');
    expect(event.breadcrumbs?.[0].data).toBeUndefined();
  });
});
