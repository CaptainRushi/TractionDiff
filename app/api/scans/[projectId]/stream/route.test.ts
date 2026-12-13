import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const mock = vi.hoisted(() => ({ user: true, project: true, status: 'ready', gt: vi.fn(), from: vi.fn(), select: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ getAuthUserId: async () => (mock.user ? 'user_owner' : null) }));
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({
  from: (table: string) => {
    mock.from(table);
    const builder = {
      select: (fields: string) => { mock.select(fields); return builder; }, eq: () => builder,
      gt: (...args: unknown[]) => { mock.gt(...args); return builder; }, order: () => builder,
      limit: async () => ({ data: [{ id: 7, phase_code: 'competitor_agent.tool', animation_type: 'code_beam',
        message: 'Running scrape_web_page', active_artifact: 'example.com', progress_pct: 48,
        unlocked_block_key: null, agent_name: 'competitor_agent', tool_name: 'scrape_web_page' }], error: null }),
      maybeSingle: async () => ({ data: mock.project ? { id: 'project', scan_status: mock.status } : null, error: null }),
    };
    return builder;
  },
}) }));
const params = Promise.resolve({ projectId: '00000000-0000-4000-8000-000000000001' });
afterEach(() => { mock.user = true; mock.project = true; mock.status = 'ready'; vi.clearAllMocks(); vi.useRealTimers(); });

describe('scan event stream lifecycle', () => {
  it('rejects anonymous requests before querying project data', async () => {
    mock.user = false;
    expect((await GET(new Request('http://localhost/stream'), { params })).status).toBe(401);
    expect(mock.from).not.toHaveBeenCalled();
  });

  it('does not open a stream for a project hidden by RLS', async () => {
    mock.project = false;
    expect((await GET(new Request('http://localhost/stream'), { params })).status).toBe(404);
  });

  it('resumes after Last-Event-ID and closes on a terminal project', async () => {
    const response = await GET(new Request('http://localhost/stream', { headers: { 'last-event-id': '6' } }), { params });
    const body = await response.text();
    expect(mock.gt).toHaveBeenCalledWith('id', 6);
    expect(mock.select).toHaveBeenCalledWith(expect.stringContaining('agent_name,tool_name'));
    expect(body).toContain('id: 7\nevent: telemetry');
    expect(body).toContain('"agent_name":"competitor_agent"');
    expect(body).toContain('"tool_name":"scrape_web_page"');
    expect(body).toContain('event: terminal');
    expect(response.headers.get('cache-control')).toContain('private');
  });

  it('cleans up timers when the reader disconnects during an active scan', async () => {
    vi.useFakeTimers(); mock.status = 'scanning';
    const response = await GET(new Request('http://localhost/stream'), { params });
    await response.body!.cancel();
    expect(vi.getTimerCount()).toBe(0);
  });
});
