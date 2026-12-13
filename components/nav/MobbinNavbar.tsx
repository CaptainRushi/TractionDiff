'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { Menu } from 'lucide-react';
import { Logo } from '@/components/shared/logo';

const PUBLIC_LINKS = [
  { href: '/#audits', label: 'Sample reports' },
  { href: '/tools', label: 'Tools' },
  { href: '/pricing', label: 'Pricing' },
];

const WORKSPACE_LINKS = [
  { href: '/app', label: 'Audits' },
  { href: '/tools', label: 'Tools' },
  { href: '/app/account', label: 'Account' },
];

export function MobbinNavbar({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const pathname = usePathname();
  const workspace = pathname === '/app' || pathname.startsWith('/app/');
  const links = workspace ? WORKSPACE_LINKS : PUBLIC_LINKS;
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const action = isAuthenticated && !workspace
    ? { href: '/app', label: 'Workspace' }
    : { href: '/app/new', label: isAuthenticated ? 'New scan' : 'Scan free' };

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#141414]/10 bg-white/95 text-[#141414] backdrop-blur-md">
      <div className="mx-auto grid h-[67px] max-w-[1280px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="TractionDiff home" className="w-fit rounded-md">
          <Logo size="sm" />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium text-[#666] hover:bg-[#f5f5f5] hover:text-[#141414] aria-[current=page]:bg-[#f5f5f5] aria-[current=page]:text-[#141414]">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2">
          {!isAuthenticated && <Link className="hidden min-h-11 items-center rounded-full px-3 text-sm font-medium text-[#666] hover:text-[#141414] md:inline-flex" href="/login">Log in</Link>}
          <Link href={action.href} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-[#141414] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#292929] sm:px-5">
            {action.label}
          </Link>
          <details ref={menu} className="relative md:hidden" onKeyDown={(event) => {
            if (event.key === 'Escape' && menu.current?.open) {
              closeMenu();
              summary.current?.focus();
            }
          }}>
            <summary ref={(element) => { summary.current = element; }} aria-label="Navigation menu" className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#141414]/10 hover:bg-[#f5f5f5] [&::-webkit-details-marker]:hidden">
              <Menu className="size-[18px]" aria-hidden="true" />
            </summary>
            <nav aria-label="Mobile navigation" className="absolute right-0 top-full mt-2 w-52 rounded-[20px] border border-[#141414]/10 bg-white p-2">
              {links.map(({ href, label }) => (
                <Link key={href} href={href} onClick={closeMenu} aria-current={pathname === href ? 'page' : undefined} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium hover:bg-[#f5f5f5] aria-[current=page]:bg-[#f5f5f5]">{label}</Link>
              ))}
              {!isAuthenticated && <Link href="/login" onClick={closeMenu} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium hover:bg-[#f5f5f5]">Log in</Link>}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
