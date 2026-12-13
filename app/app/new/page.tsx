import { SaasDiscoveryWizard } from '@/components/intake/SaasDiscoveryWizard';
import { LIMITS } from '@/lib/config/limits';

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
  BACKEND_UNAVAILABLE: 'The scan worker is unavailable. Try again once it is online.',
};

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; url?: string; repo?: string; mode?: string }>;
}) {
  const { error, url, repo, mode } = await searchParams;

  return (
    <SaasDiscoveryWizard
      initialUrl={url}
      initialRepo={repo}
      startWithQuestions={mode === 'questions'}
      initialError={error ? ERRORS[error] ?? 'Something went wrong. Try again.' : undefined}
    />
  );
}
