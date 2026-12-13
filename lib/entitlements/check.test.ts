import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasValidationPass, isPaymentBypassed } from './check';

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
});
