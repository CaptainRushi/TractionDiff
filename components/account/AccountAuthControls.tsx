'use client';

import { useClerk } from '@clerk/nextjs';

export function AccountAuthControls() {
  const { openUserProfile, signOut } = useClerk();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => openUserProfile()}
        className="button-ghost h-[44px] px-5"
      >
        Manage GitHub &amp; Profile
      </button>
      <button
        type="button"
        onClick={() => void signOut({ redirectUrl: '/' })}
        className="button-tonal h-[44px] px-5"
      >
        Sign Out
      </button>
    </div>
  );
}
