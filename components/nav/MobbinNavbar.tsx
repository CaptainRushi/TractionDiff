'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/shared/logo';
import GlassSurface from '@/components/ui/GlassSurface';

const PUBLIC_LINKS = [
  { href: '/#audits', label: 'Audits' },
  { href: '/#audits', label: 'Competitors' },
  { href: '/#audits', label: 'Live Radar' },
  { href: '/tools', label: 'Tools Directory' },
  { href: '/pricing', label: 'Pricing' },
] as const;

const WORKSPACE_LINKS = [
  { href: '/app', label: 'Audits' },
  { href: '/tools', label: 'Tools' },
  { href: '/app/account', label: 'Account' },
] as const;

export function MobbinNavbar({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const pathname = usePathname();
  const workspace = pathname === '/app' || pathname.startsWith('/app/');
  const links = workspace ? WORKSPACE_LINKS : PUBLIC_LINKS;
  const action =
    isAuthenticated && !workspace
      ? { href: '/app', label: 'Open Workspace', mobileLabel: 'Workspace' }
      : {
          href: '/app/new',
          label: isAuthenticated ? 'New scan' : 'Scan for free',
          mobileLabel: isAuthenticated ? 'New scan' : 'Scan free',
        };

  return (
    <header className="fixed top-5 inset-x-3 sm:inset-x-5 z-50 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-[1120px]">
        <GlassSurface
          width="100%"
          height={56}
          borderRadius={28}
          distortionScale={-140}
          displace={1.1}
          blur={11}
          borderWidth={0.07}
          brightness={50}
          opacity={0.93}
          backgroundOpacity={0.84}
          saturation={1.15}
          redOffset={0}
          greenOffset={8}
          blueOffset={16}
          className="transition duration-150"
        >
          <div className="flex h-full w-full items-center justify-between gap-2 px-0.5 pl-2 sm:px-1 sm:pl-3">
            <Link href="/" aria-label="TractionDiff home" className="shrink-0">
              <Logo />
            </Link>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
              {links.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className="flex h-9 items-center whitespace-nowrap rounded-full px-3 type-body-sm font-medium text-[#3F3F46] hover:bg-[#4040400F] hover:text-[#141414] aria-[current=page]:bg-[#4040400F] aria-[current=page]:text-[#141414] transition duration-150"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              {!isAuthenticated && (
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-2.5 sm:px-3 type-label-sm text-[#141414] hover:bg-[#4040400F] transition duration-150"
                >
                  Log in
                </Link>
              )}
              {isAuthenticated && !workspace && (
                <Link
                  href="/app/account"
                  aria-label="Account settings"
                  className="flex size-9 items-center justify-center rounded-full bg-[#4040400F] type-label-sm text-[#141414] hover:bg-[#141414]/10 transition duration-150"
                >
                  A
                </Link>
              )}
              <Link
                href={action.href}
                className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#141414] px-3.5 sm:px-4 type-label-sm text-[#FFFFFF] hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-150"
              >
                <span className="sm:hidden">{action.mobileLabel}</span>
                <span className="hidden sm:inline">{action.label}</span>
              </Link>
            </div>
          </div>
        </GlassSurface>
      </div>
    </header>
  );
}
