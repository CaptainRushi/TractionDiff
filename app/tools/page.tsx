import { Suspense } from 'react';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { ToolsDirectoryClient } from '@/components/tools/ToolsDirectoryClient';
import { getAuthUser } from '@/lib/auth/session';

async function AuthAwareNavbar() {
  const user = await getAuthUser();
  return <MobbinNavbar isAuthenticated={Boolean(user)} userEmail={user?.email ?? null} />;
}

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <Suspense fallback={<MobbinNavbar isAuthenticated={false} />}>
        <AuthAwareNavbar />
      </Suspense>
      <main id="main-content">
        <ToolsDirectoryClient />
      </main>
    </div>
  );
}
