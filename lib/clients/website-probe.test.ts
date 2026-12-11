import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lookup } from 'node:dns/promises';
import { request } from 'node:https';
import { probeWebsite } from './website-probe';

vi.mock('node:dns/promises', () => ({ lookup: vi.fn() }));
vi.mock('node:https', () => ({ request: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

describe('website probe network boundary', () => {
  it('rejects a private host before making an HTTP request', async () => {
    vi.mocked(lookup).mockResolvedValue([{ address: '127.0.0.1', family: 4 }] as never);
    await expect(probeWebsite('https://private.example')).rejects.toThrow('Public website required');
    expect(request).not.toHaveBeenCalled();
  });

  it('rejects DNS rebinding between initial validation and connection pinning', async () => {
    vi.mocked(lookup).mockResolvedValueOnce([{ address: '93.184.216.34', family: 4 }] as never)
      .mockResolvedValueOnce([{ address: '169.254.169.254', family: 4 }] as never);
    await expect(probeWebsite('https://rebind.example')).rejects.toThrow('Unsafe DNS response');
    expect(request).not.toHaveBeenCalled();
  });

  it('rejects credentials and IP-literal targets', async () => {
    await expect(probeWebsite('https://user:secret@example.com')).rejects.toThrow('Public website required');
    await expect(probeWebsite('https://127.0.0.1')).rejects.toThrow('Public website required');
    expect(request).not.toHaveBeenCalled();
  });
});
