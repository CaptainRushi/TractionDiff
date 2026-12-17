'use server';

import { redirect } from 'next/navigation';
import { getAuthUserId } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/clients/posthog';
import { IntakeSchema, type Intake } from '@/lib/intake/questions';
import { createScan, CreateScanSchema } from '@/lib/scans/create';
import { createClient } from '@/lib/supabase/server';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from '@/lib/utils/source-input';

function field(value: FormDataEntryValue | null) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export async function createProject(formData: FormData) {
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');
  const supabase = await createClient();
  const intakeAnswers = {
    platform_elevator_pitch: field(formData.get('pitch')),
    target_users: field(formData.get('targetUsers')),
    core_problem_solved: field(formData.get('problem')),
    business_model: field(formData.get('businessModel')),
    current_stage: field(formData.get('stage')),
    biggest_bottleneck: field(formData.get('bottleneck')),
    pricing_summary: field(formData.get('pricing')),
    monthly_marketing_budget_usd: field(formData.get('budget')) ? Number(field(formData.get('budget'))) : undefined,
  };
  let intake: Intake | undefined;
  if (Object.values(intakeAnswers).some((value) => value !== undefined)) {
    const parsedIntake = IntakeSchema.safeParse(intakeAnswers);
    if (!parsedIntake.success) redirect('/app/new?error=INVALID_INTAKE');
    intake = parsedIntake.data;
  }
  const input = CreateScanSchema.safeParse({
    projectId: field(formData.get('projectId')),
    name: field(formData.get('name')),
    liveUrl: normalizeLiveUrlInput(field(formData.get('liveUrl'))),
    githubRepo: normalizeGithubRepoInput(field(formData.get('githubRepo'))),
    pricePoint: field(formData.get('pricePoint')),
    intake,
  });
  if (!input.success) {
    const error = input.error.issues[0]?.message === 'INVALID_REPO' ? 'INVALID_REPO' : 'INVALID_INPUT';
    redirect(`/app/new?error=${error}`);
  }
  let result;
  try {
    result = await createScan(supabase, userId, input.data);
  } catch (error) {
    console.error('[createProject] createScan failed:', error instanceof Error ? error.message : error);
    redirect('/app/new?error=SCAN_CREATE_FAILED');
  }
  if ('error' in result) redirect(`/app/new?error=${result.error}`);
  if (result.queued) await captureServerEvent(userId, 'scan_started', { projectId: result.projectId });
  redirect(`/app/p/${result.projectId}`);
}
