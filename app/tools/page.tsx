import { Suspense } from 'react';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { ToolsDirectoryClient } from '@/components/tools/ToolsDirectoryClient';
import { createClient } from '@/lib/supabase/server';

async function AuthAwareNavbar() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (!configured) return <MobbinNavbar isAuthenticated={false} />;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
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
