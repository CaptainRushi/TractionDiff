import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasValidationPass, isPaymentBypassed, isUnlimitedAccount } from './check';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('payment gate bypass', () => {
  it('unlocks all features automatically in non-production dev mode', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('DISABLE_PAYMENT_GATE', '');
    expect(isPaymentBypassed()).toBe(true);
    const rpc = vi.fn();
    expect(await hasValidationPass({ rpc } as never, 'proj-1')).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('requires real validation pass in production unless DISABLE_PAYMENT_GATE=true', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DISABLE_PAYMENT_GATE', '');
    expect(isPaymentBypassed()).toBe(false);
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    expect(await hasValidationPass({ rpc } as never, 'proj-1')).toBe(false);
    expect(rpc).toHaveBeenCalledWith('has_project_pass', { p_project_id: 'proj-1' });

    vi.stubEnv('DISABLE_PAYMENT_GATE', 'true');
    expect(isPaymentBypassed()).toBe(true);
  });

  it('checks unlimited account allowlist safely via RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    expect(await isUnlimitedAccount({ rpc } as never, 'user_123')).toBe(true);
    expect(rpc).toHaveBeenCalledWith('is_unlimited_account', { p_user_id: 'user_123' });

    expect(await isUnlimitedAccount({ rpc } as never, '')).toBe(false);
    const errRpc = vi.fn().mockResolvedValue({ data: null, error: { message: 'boom' } });
    expect(await isUnlimitedAccount({ rpc: errRpc } as never, 'user_123')).toBe(false);
  });
});
