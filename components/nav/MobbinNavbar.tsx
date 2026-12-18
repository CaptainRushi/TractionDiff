'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserButton } from '@clerk/nextjs';
import { Logo } from '@/components/shared/logo';
import { SymWashLink } from '@/components/landing/symmetry-motion';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { cn } from '@/lib/utils';

const PUBLIC_LINKS = [
  { href: '/#agents', label: '6 AI Agents' },
  { href: '/#blocks', label: '12 Blocks' },
  { href: '/#radar', label: 'Live Radar' },
] as const;

const WORKSPACE_LINKS = [
  { href: '/app', label: 'Dashboard' },
  { href: '/app/new', label: 'New Audit' },
  { href: '/tools', label: 'Tools Directory' },
  { href: '/app/account', label: 'Account' },
] as const;

function isWorkspaceNavActive(pathname: string, href: string): boolean {
  if (href === '/app') return pathname === '/app' || pathname.startsWith('/app/p/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobbinNavbar({
  isAuthenticated = false,
  clerkConfigured = false,
}: {
  isAuthenticated?: boolean;
  clerkConfigured?: boolean;
}) {
  const pathname = usePathname();
  const workspace = pathname === '/app' || pathname.startsWith('/app/');
  const links = workspace ? WORKSPACE_LINKS : PUBLIC_LINKS;
  const [stuck, setStuck] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      data-stuck={stuck || undefined}
      className={cn(
        'sticky top-0 z-40 border-b transition-[border-color] duration-300',
        pathname === '/' && 'sym-nav-drop',
        stuck ? 'border-border' : 'border-border/60',
      )}
    >
      {/* Symmetry frosted sheet fade-in on scroll */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 bg-background/90 backdrop-blur-md backdrop-saturate-150 transition-opacity duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]',
          stuck ? 'opacity-100' : 'opacity-75',
        )}
      />

      <div className="relative mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={workspace ? '/app' : '/'}
          aria-label={workspace ? 'TractionDiff dashboard' : 'TractionDiff home'}
          className="shrink-0 transition-transform duration-150 active:scale-[0.98]"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {links.map((item) => {
            const active = workspace ? isWorkspaceNavActive(pathname, item.href) : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="sym-link-rule rounded-full py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          {!workspace && (
            <>
              <Link
                href="/tools"
                className="hidden rounded-full border border-border bg-card px-4 py-2 text-[13px] font-medium transition-colors hover:bg-muted active:scale-[0.97] sm:inline-flex"
              >
                {`${TOOLS_CATALOG.length} Tools`}
              </Link>
              {!isAuthenticated && (
                <Link
                  href="/login"
                  className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
                >
                  Log in
                </Link>
              )}
            </>
          )}

          <SymWashLink
            href={isAuthenticated && !workspace ? '/app' : '/app/new'}
            washClassName="bg-white/15"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground"
          >
            {isAuthenticated ? (workspace ? 'New Scan' : 'Dashboard') : 'Scan free'}
          </SymWashLink>

          {workspace && clerkConfigured ? (
            <UserButton
              userProfileUrl="/app/account"
              userProfileMode="navigation"
            />
          ) : null}

          {!workspace && (
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setOpenForPath((current) => (current === pathname ? null : pathname))}
              className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-transform duration-200 active:scale-[0.88] md:hidden"
            >
              <span className="relative flex h-3 w-4 flex-col justify-between" aria-hidden="true">
                <span
                  className={cn(
                    'block h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    mobileOpen && 'translate-y-[5px] rotate-45',
                  )}
                />
                <span
                  className={cn(
                    'block h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    mobileOpen && '-translate-y-[5px] -rotate-45',
                  )}
                />
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile public dropdown */}
      {!workspace && mobileOpen && (
        <div className="relative border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpenForPath(null)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/tools"
              onClick={() => setOpenForPath(null)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {TOOLS_CATALOG.length} Tools
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login"
                onClick={() => setOpenForPath(null)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Log in
              </Link>
            )}
          </nav>
        </div>
      )}

      {workspace && (
        <nav aria-label="Mobile workspace navigation" className="relative flex flex-wrap justify-center gap-5 border-t border-border py-2 text-xs text-muted-foreground md:hidden">
          {WORKSPACE_LINKS.map((item) => {
            const active = isWorkspaceNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="py-1 aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
