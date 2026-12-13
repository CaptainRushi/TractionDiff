import { auth, clerkClient, currentUser } from '@clerk/nextjs/server';

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
      process.env.CLERK_SECRET_KEY?.trim(),
  );
}

export async function getClerkToken(): Promise<string | null> {
  if (!isClerkConfigured()) return null;
  try {
    const session = await auth();
    if (!session.userId) return null;
    return await session.getToken();
  } catch {
    return null;
  }
}

export async function getAuthUserId(): Promise<string | null> {
  if (!isClerkConfigured()) return null;
  try {
    const { userId } = await auth();
    return userId ?? null;
  } catch {
    return null;
  }
}

export interface AuthUserSummary {
  id: string;
  email: string | null;
  githubLogin: string | null;
}

export async function getAuthUser(): Promise<AuthUserSummary | null> {
  const userId = await getAuthUserId();
  if (!userId) return null;
  try {
    const user = await currentUser();
    if (!user) return { id: userId, email: null, githubLogin: null };
    const primaryEmail =
      user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId)
        ?.emailAddress ??
      user.emailAddresses[0]?.emailAddress ??
      null;
    const githubAccount = user.externalAccounts.find(
      (account) => account.provider === 'github' || account.provider === 'oauth_github',
    );
    return {
      id: user.id,
      email: primaryEmail,
      githubLogin: githubAccount?.username ?? null,
    };
  } catch {
    return { id: userId, email: null, githubLogin: null };
  }
}

export async function getUserEmailById(userId: string): Promise<string | null> {
  if (!isClerkConfigured()) return null;
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    return (
      user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId)
        ?.emailAddress ??
      user.emailAddresses[0]?.emailAddress ??
      null
    );
  } catch {
    return null;
  }
}

export async function getGitHubOAuthToken(userId: string): Promise<string | null> {
  if (!isClerkConfigured()) return null;
  try {
    const client = await clerkClient();
    const response = await client.users.getUserOauthAccessToken(userId, 'github');
    return response.data[0]?.token ?? null;
  } catch {
    return null;
  }
}
