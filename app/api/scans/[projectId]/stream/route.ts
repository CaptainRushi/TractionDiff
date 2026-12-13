import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';

export const maxDuration = 30;

export async function GET(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const supabase = await createClient();
  const parsed = z.string().uuid().safeParse((await params).projectId);
  if (!parsed.success) return Response.json({ error: 'Invalid project' }, { status: 400 });
  const projectId = parsed.data;
  const { data: project, error } = await supabase.from('projects').select('id').eq('id', projectId).maybeSingle();
  if (error) return Response.json({ error: 'Stream unavailable' }, { status: 503 });
  if (!project) return Response.json({ error: 'Project not found' }, { status: 404 });
  const cursor = z.coerce.number().int().nonnegative().safeParse(request.headers.get('last-event-id') ?? '0');
  let lastId = cursor.success ? cursor.data : 0;
  let closed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let close: (cancelled?: boolean) => void = () => {};
  const onAbort = () => close();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      close = (cancelled = false) => {
        if (closed) return;
        closed = true;
        clearTimeout(timer); clearTimeout(deadline);
        request.signal.removeEventListener('abort', onAbort);
        if (!cancelled) controller.close();
      };
      const send = (event: string, data: unknown, id?: number) => {
        if (!closed) controller.enqueue(encoder.encode(`${id === undefined ? '' : `id: ${id}\n`}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      const poll = async () => {
        if (closed) return;
        try {
          const { data, error } = await supabase.from('scan_telemetry').select('id,phase_code,animation_type,message,active_artifact,progress_pct,unlocked_block_key,agent_name,tool_name').eq('project_id', projectId).gt('id', lastId).order('id').limit(100);
          if (error) throw error;
          for (const entry of data ?? []) { lastId = entry.id; send('telemetry', entry, entry.id); }
          const { data: state, error: stateError } = await supabase.from('projects').select('scan_status').eq('id', projectId).maybeSingle();
          if (stateError || !state) throw stateError ?? new Error('Project removed');
          if ((state.scan_status === 'ready' || state.scan_status === 'failed') && (data?.length ?? 0) < 100) {
            send('terminal', { status: state.scan_status }); close(); return;
          }
          if (!closed) { controller.enqueue(encoder.encode(': heartbeat\n\n')); timer = setTimeout(poll, 1_200); }
        } catch { send('stream-error', { error: 'Live updates interrupted. Reconnecting.' }); close(); }
      };
      controller.enqueue(encoder.encode('retry: 2000\n\n'));
      request.signal.addEventListener('abort', onAbort, { once: true });
      deadline = setTimeout(close, 25_000);
      if (request.signal.aborted) close(); else void poll();
    },
    cancel() { close(true); },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'private, no-cache, no-transform', 'X-Accel-Buffering': 'no' } });
}
