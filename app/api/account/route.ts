import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { deleteAccount } from '@/lib/supabase/admin';

export async function DELETE(request: Request) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  if (!z.object({ confirm: z.literal('DELETE') }).safeParse(body).success) {
    return Response.json({ error: 'Account deletion requires confirmation' }, { status: 400 });
  }
  try {
    const { error } = await deleteAccount(userId);
    if (error) throw error;
  } catch { return Response.json({ error: 'Could not delete account' }, { status: 503 }); }
  return new Response(null, { status: 204 });
}
