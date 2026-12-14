'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/shared/logo';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';

const PUBLIC_LINKS = [
  { href: '/#agents', label: '6 AI Agents' },
  { href: '/#blocks', label: '12 Blocks' },
  { href: '/#radar', label: 'Live Radar' },
] as const;

const WORKSPACE_LINKS = [
  { href: '/app', label: 'Projects' },
  { href: '/tools', label: 'Tools' },
  { href: '/app/account', label: 'Account' },
] as const;

export function MobbinNavbar({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const pathname = usePathname();
  const workspace = pathname === '/app' || pathname.startsWith('/app/');
  const links = workspace ? WORKSPACE_LINKS : PUBLIC_LINKS;
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3">
        <Link href="/" aria-label="TractionDiff home" className="shrink-0"><Logo /></Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {links.map((item) => <Link key={item.label} href={item.href} aria-current={pathname === item.href ? 'page' : undefined} className="rounded-full py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground">{item.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2.5">
          <Link href={workspace ? '/app/account' : '/tools'} className="hidden rounded-full border border-border bg-card px-4 py-2 text-[13px] font-medium hover:bg-muted sm:inline-flex">{workspace ? 'Account' : `${TOOLS_CATALOG.length} Tools`}</Link>
          <Link href={isAuthenticated && !workspace ? '/app' : '/app/new'} className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]">{isAuthenticated ? workspace ? 'New scan' : 'Dashboard' : 'Scan free'}</Link>
        </div>
      </div>
      {workspace && <nav aria-label="Mobile workspace navigation" className="absolute inset-x-0 top-16 flex justify-center gap-6 border-b border-border bg-background/95 py-2 text-xs text-muted-foreground md:hidden">{WORKSPACE_LINKS.map((item) => <Link key={item.href} href={item.href} className="py-1">{item.label}</Link>)}</nav>}
    </header>
  );
}
