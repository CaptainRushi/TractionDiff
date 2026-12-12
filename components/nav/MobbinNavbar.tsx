'use client';

import Link from 'next/link';
import { Logo } from '@/components/shared/logo';

const NAV_LINKS = [
  { href: '/#audits', label: 'Audits' },
  { href: '/#audits', label: 'Competitors' },
  { href: '/#audits', label: 'Live Radar' },
  { href: '/tools', label: 'Tools Directory' },
  { href: '/#pricing', label: 'Pricing' },
] as const;

export function MobbinNavbar({
  isAuthenticated = false,
  userEmail,
}: {
  isAuthenticated?: boolean;
  userEmail?: string | null;
}) {
  const initial = userEmail?.trim().charAt(0).toUpperCase() || 'F';

  return (
    <header className="fixed top-5 inset-x-5 z-50 pointer-events-none">
      <div className="pointer-events-auto mx-auto flex h-[56px] max-w-[1120px] items-center justify-between rounded-full bg-[#FFFFFFE6] backdrop-blur-md px-3 pl-5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] transition duration-150">
        <Link href="/" aria-label="TractionDiff home">
          <Logo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex h-9 items-center whitespace-nowrap rounded-full px-3 type-body-sm text-[#707070] hover:bg-[#4040400F] hover:text-[#141414] transition duration-150"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                href="/app/account"
                aria-label="Account settings"
                className="flex size-9 items-center justify-center rounded-full bg-[#4040400F] type-label-sm text-[#141414] hover:bg-[#141414]/10 transition duration-150"
              >
                {initial}
              </Link>
              <Link
                href="/app"
                className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#141414] px-4 type-label-sm text-[#FFFFFF] hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-150"
              >
                Open Workspace
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-3 type-label-sm text-[#141414] hover:bg-[#4040400F] transition duration-150"
              >
                Log in
              </Link>
              <Link
                href="/app/new"
                className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#141414] px-4 type-label-sm text-[#FFFFFF] hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-150"
              >
                Scan for free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
