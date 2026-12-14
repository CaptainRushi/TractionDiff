import { CopyPillButton } from '@/components/shared/copy-pill-button';
import type { Block04Payload } from '@/lib/design/v2-types';

export function Block04CopyDiff({ data }: { data: Block04Payload }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-muted px-3 py-1 type-caption font-semibold tabular-nums text-foreground">
            Clarity {data.clarityBefore} → {data.clarityAfter}
          </span>
          <span className="rounded-full bg-card px-3 py-1 type-caption text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">
            Angle: {data.angle}
          </span>
        </div>
        <CopyPillButton text={data.jsxSnippet} label="Copy JSX Hero" variant="primary" />
      </div>

      {/* Before / After Diff */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[24px] border border-[#F5C6BC] bg-danger-tint p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="inline-flex rounded-full bg-card px-2.5 py-0.5 type-caption font-semibold text-muted-foreground">
              - BEFORE
            </span>
            <p className="type-h4 mt-4 text-muted-foreground">{data.beforeHero}</p>
            <p className="type-body-sm mt-3 text-muted-foreground">{data.beforeSubheadline}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.jargonFlags.map((flag) => (
              <span
                key={flag.term}
                className="rounded-full bg-card px-2.5 py-1 type-caption line-through text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]"
              >
                {flag.term}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-[#B8DDD7] bg-success-tint p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-full bg-success px-2.5 py-0.5 type-caption font-semibold text-white">
                + AFTER
              </span>
              <CopyPillButton text={data.afterHero} label="Copy Headline" variant="ghost" />
            </div>
            <p className="type-h4 mt-4 text-foreground">{data.afterHero}</p>
            <p className="type-body-sm mt-3 text-muted-foreground">{data.afterSubheadline}</p>
          </div>
          <ul className="space-y-2 border-t border-foreground/[0.06] pt-4">
            {data.outcomeBullets.map((bullet) => (
              <li key={bullet} className="type-body-sm flex items-start gap-2 text-foreground">
                <span className="font-semibold">✓</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Jargon replacement table + Platform gaps */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-x-auto rounded-[24px] bg-card shadow-[inset_0_0_0_1px_var(--border)] lg:col-span-7">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border type-caption text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Flagged Term</th>
                <th className="px-5 py-3 font-semibold">Why It Fails</th>
                <th className="px-5 py-3 font-semibold">Replacement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/[0.06]">
              {data.jargonFlags.map((flag) => (
                <tr key={flag.term}>
                  <td className="px-5 py-3 type-caption font-semibold line-through text-muted-foreground">
                    {flag.term}
                  </td>
                  <td className="px-5 py-3 type-caption text-muted-foreground">{flag.whyItFails}</td>
                  <td className="px-5 py-3 type-caption font-semibold text-foreground">
                    {flag.replacement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[24px] bg-muted p-6 lg:col-span-5">
          <h4 className="type-label-sm text-foreground">Platform Conversion Gaps</h4>
          <ul className="mt-4 space-y-2.5">
            {data.platformGaps.map((gap) => (
              <li key={gap} className="type-body-sm flex items-start gap-2 text-muted-foreground">
                <span className="text-foreground font-semibold">→</span>
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
