'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import { createClient } from '@/lib/supabase/client';

export type ShowcaseSegmentId = 'all' | 'copy' | 'radar' | 'tools';

export interface FloatingNavbarUser {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

interface FloatingMobbinNavbarProps {
  user?: FloatingNavbarUser | null;
  onSelectSegment?: (segment: ShowcaseSegmentId) => void;
}

const NAV_ITEMS: Array<{
  label: string;
  href: string;
  segment?: ShowcaseSegmentId;
}> = [
  { label: 'Audits', href: '#showcase', segment: 'all' },
  { label: 'Copy Diffs', href: '#showcase', segment: 'copy' },
  { label: 'Buyer Radar', href: '#showcase', segment: 'radar' },
  { label: 'Tools', href: '#showcase', segment: 'tools' },
  { label: 'Pricing', href: '#pricing' },
];

export function FloatingMobbinNavbar({ user, onSelectSegment }: FloatingMobbinNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clientUser, setClientUser] = useState<FloatingNavbarUser | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (user !== undefined) return;
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    let mounted = true;
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!mounted || !data.user) return;
        const meta = data.user.user_metadata as Record<string, unknown> | undefined;
        setClientUser({
          name:
            typeof meta?.full_name === 'string'
              ? meta.full_name
              : typeof meta?.user_name === 'string'
                ? meta.user_name
                : null,
          email: data.user.email ?? null,
          avatarUrl: typeof meta?.avatar_url === 'string' ? meta.avatar_url : null,
        });
      })
      .catch(() => {
        // Unauthenticated or unconfigured client session.
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  const activeUser = user !== undefined ? user : clientUser;

  const handleNavClick = (segment?: ShowcaseSegmentId) => {
    if (segment && onSelectSegment) {
      onSelectSegment(segment);
    }
    setMobileOpen(false);
  };

  const initials = (activeUser?.name ?? activeUser?.email ?? 'TD').slice(0, 2).toUpperCase();

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-[1040px] mx-auto h-14 rounded-full bg-white/85 backdrop-blur-md border px-3 pl-4 flex items-center justify-between transition-[border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-[#D4D4D8] shadow-[0_2px_12px_rgba(9,9,11,0.04)]'
            : 'border-[#E4E4E7]'
        }`}
      >
        {/* Left brand lockup */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/20 rounded-full pr-1"
          aria-label="TractionDiff home"
        >
          <span className="h-7 w-7 rounded-lg bg-[#09090B] text-white flex items-center justify-center shrink-0">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 2.5V6.5M2.5 4.5H6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M11.5 3L4.5 13"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M9.5 11.5H13.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#09090B]">
            TractionDiff
          </span>
          <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F4F5] px-2 py-0.5 rounded-full">
            v0.1
          </span>
        </Link>

        {/* Center navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => handleNavClick(item.segment)}
              className="px-3.5 py-1.5 rounded-full text-[13.5px] font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5] transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right auth & primary CTA */}
        <div className="flex items-center gap-1.5">
          {activeUser ? (
            <>
              {activeUser.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeUser.avatarUrl}
                  alt={activeUser.name ?? 'Account avatar'}
                  className="h-7 w-7 rounded-full border border-[#E4E4E7] object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="h-7 w-7 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-[11px] font-mono font-medium text-[#09090B] flex items-center justify-center"
                >
                  {initials}
                </span>
              )}
              <Link
                href="/app"
                className="rounded-full bg-[#09090B] text-white text-[13.5px] font-medium px-4 py-2 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] duration-150"
              >
                Workspace
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex text-[13.5px] font-medium text-[#52525B] hover:text-[#09090B] px-3 py-1.5 rounded-full transition-colors duration-150"
              >
                Log in
              </Link>
              <Link
                href="/app/new"
                className="rounded-full bg-[#09090B] text-white text-[13.5px] font-medium px-4 py-2 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap"
              >
                Scan free
              </Link>
            </>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden h-9 w-9 rounded-full border border-[#E4E4E7] bg-white text-[#09090B] flex items-center justify-center hover:bg-[#F4F4F5] active:scale-[0.96] transition-[background-color,transform] duration-150"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown card */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: MOBBIN_EASE }}
            className="md:hidden pointer-events-auto rounded-2xl bg-white border border-[#E4E4E7] p-4 mt-2 max-w-[1040px] mx-auto shadow-[0_8px_24px_rgba(9,9,11,0.06)]"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNavClick(item.segment)}
                  className="px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              {!activeUser ? (
                <div className="pt-2 mt-2 border-t border-[#E4E4E7] flex items-center gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-full border border-[#E4E4E7] bg-white text-[#09090B] text-[13.5px] font-medium py-2.5"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/app/new"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-full bg-[#09090B] text-white text-[13.5px] font-medium py-2.5"
                  >
                    Scan free
                  </Link>
                </div>
              ) : null}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
