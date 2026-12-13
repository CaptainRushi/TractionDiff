'use client';

import { useClerk } from '@clerk/nextjs';

export function AccountAuthControls() {
  const { openUserProfile, signOut } = useClerk();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => openUserProfile()}
        className="button-primary min-h-11 px-5 text-sm"
      >
        Manage GitHub and profile
      </button>
      <button
        type="button"
        onClick={() => void signOut({ redirectUrl: '/' })}
        className="button-ghost min-h-11 px-5"
      >
        Sign out
      </button>
    </div>
  );
}
