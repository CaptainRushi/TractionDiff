import Link from 'next/link';
import { BrandMark } from './brand-mark';
import { FooterStage } from './footer-stage';

export function SiteFooter() {
  return (
    <footer className="dark mt-auto bg-foreground text-white">
      <div className="mx-auto max-w-[1440px] px-5 pt-20 pb-12 sm:px-6 sm:pt-28 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-white transition-opacity hover:opacity-80"
            >
              <BrandMark />
              <span className="text-lg font-semibold tracking-[-0.02em]">TractionDiff</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#adadad]">
              Code-grounded positioning, channel guardrails, and live buyer complaints for technical
              SaaS founders.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="space-y-3.5">
              <p className="text-sm font-semibold text-white">Product</p>
              <ul className="space-y-2.5 text-sm text-[#adadad]">
                <li>
                  <Link href="/app" className="transition-colors hover:text-white">
                    Scan my SaaS
                  </Link>
                </li>
                <li>
                  <Link href="/#sample-report" className="transition-colors hover:text-white">
                    Sample report
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <Link href="/pricing" className="transition-colors hover:text-white">
                    Validation Pass
                  </Link>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                    $29
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Link href="/pricing" className="transition-colors hover:text-white">
                    Copilot
                  </Link>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                    Waitlist
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <p className="text-sm font-semibold text-white">Workflow</p>
              <ul className="space-y-2.5 text-sm text-[#adadad]">
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-white">
                    Deep scanner
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-white">
                    Copy rewrite
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-white">
                    Channel guardrails
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-white">
                    Buyer radar
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <p className="text-sm font-semibold text-white">Data &amp; Trust</p>
              <ul className="space-y-2.5 text-sm text-[#adadad]">
                <li>
                  <Link href="/#faq" className="transition-colors hover:text-white">
                    Read-only GitHub
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="transition-colors hover:text-white">
                    No auto-posting
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition-colors hover:text-white">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#adadad] sm:flex-row sm:items-center">
          <p>© 2026 TractionDiff. Read-only scan. Delete your data any time.</p>
          <p className="font-mono text-white/60">Max 15 repo files · Max 5 pages · 7-day radar</p>
        </div>

        <FooterStage />
      </div>
    </footer>
  );
}
