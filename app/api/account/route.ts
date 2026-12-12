import { z } from 'zod';
import { deleteAccount } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  if (!z.object({ confirm: z.literal('DELETE') }).safeParse(body).success) {
    return Response.json({ error: 'Account deletion requires confirmation' }, { status: 400 });
  }
  try {
    const { error } = await deleteAccount(user.id);
    if (error) throw error;
  } catch { return Response.json({ error: 'Could not delete account' }, { status: 503 }); }
  await supabase.auth.signOut({ scope: 'local' });
  return new Response(null, { status: 204 });
}
