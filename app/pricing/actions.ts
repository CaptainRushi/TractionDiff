'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const WaitlistSchema = z.object({ email: z.string().trim().email().max(320) });

export async function joinWaitlist(formData: FormData) {
  const parsed = WaitlistSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) redirect('/pricing?waitlist=invalid');

  const supabase = await createClient();
  const { error } = await supabase
    .from('waitlist')
    .insert({ email: parsed.data.email, tier_interest: 'copilot' });

  // Already on the list: the unique email is the only expected conflict.
  if (error && error.code !== '23505') redirect('/pricing?waitlist=failed');
  redirect('/pricing?waitlist=joined');
}
