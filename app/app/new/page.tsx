import { z } from 'zod';
import { SaasDiscoveryWizard } from '@/components/intake/SaasDiscoveryWizard';
import { getAuthUserId } from '@/lib/auth/session';
import { LIMITS } from '@/lib/config/limits';
import { IntakeSchema, type Intake } from '@/lib/intake/questions';
import { createClient } from '@/lib/supabase/server';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from '@/lib/utils/source-input';

// Reads searchParams for form errors/prefill; allow a blocking dynamic route.
export const instant = false;

const ERRORS: Record<string, string> = {
  SOURCE_REQUIRED: 'Add a Live Website URL, a GitHub repo, or both to start scanning.',
  INVALID_URL: 'That URL is not a public http(s) address.',
  INVALID_REPO: 'GitHub repository must look like owner/name.',
  INVALID_INTAKE: 'Fill every required discovery question, or skip questions to scan directly.',
  RATE_LIMITED: `Three scans per day is the limit (${LIMITS.SCANS_PER_USER_PER_DAY}). Try again tomorrow.`,
  INVALID_INPUT: 'Check the URL or repository format and try again.',
  ALREADY_HAVE_PROJECT:
    'You already have an active project. Delete it from /app before creating another.',
  SCAN_CREATE_FAILED: 'Could not reserve this scan in the database. Please try again.',
  BACKEND_UNAVAILABLE: 'The scan worker is unavailable. Try again once it is online.',
};

function parseSource(source: string | undefined): { url?: string; repo?: string } {
  const value = source?.trim();
  if (!value) return {};
  const looksLikeRepo =
    /^(?:https?:\/\/)?(?:www\.)?github\.com\//i.test(value) || /^[\w-]+\/[\w.-]+$/.test(value);
  return looksLikeRepo
    ? { repo: normalizeGithubRepoInput(value) ?? value }
    : { url: normalizeLiveUrlInput(value) ?? value };
}

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    url?: string;
    repo?: string;
    source?: string;
    mode?: string;
    projectId?: string;
  }>;
}) {
  const { error, url, repo, source, mode, projectId } = await searchParams;
  const fromSource = parseSource(source);
  let initialUrl = url ?? fromSource.url;
  let initialRepo = repo ?? fromSource.repo;
  let initialProjectId: string | undefined;
  let initialIntake: Partial<Intake> | undefined;

  const validProjectId = z.uuid().safeParse(projectId);
  if (validProjectId.success && (await getAuthUserId())) {
    const supabase = await createClient();
    const [{ data: project }, { data: intakeRow }] = await Promise.all([
      supabase
        .from('projects')
        .select('id, live_url, github_repo')
        .eq('id', validProjectId.data)
        .maybeSingle(),
      supabase
        .from('project_intake_answers')
        .select('*')
        .eq('project_id', validProjectId.data)
        .maybeSingle(),
    ]);
    if (project) {
      initialProjectId = project.id;
      initialUrl = initialUrl ?? project.live_url ?? undefined;
      initialRepo = initialRepo ?? project.github_repo ?? undefined;
      const parsedIntake = IntakeSchema.partial().safeParse(intakeRow ?? undefined);
      if (parsedIntake.success) initialIntake = parsedIntake.data;
    }
  }

  return (
    <SaasDiscoveryWizard
      initialProjectId={initialProjectId}
      initialUrl={initialUrl}
      initialRepo={initialRepo}
      initialIntake={initialIntake}
      startWithQuestions={mode === 'questions' || Boolean(initialProjectId)}
      initialError={error ? ERRORS[error] ?? 'Something went wrong. Try again.' : undefined}
    />
  );
}
