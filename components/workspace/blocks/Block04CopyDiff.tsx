import { CopyPillButton } from '@/components/shared/copy-pill-button';
import type { Block04Payload } from '@/lib/design/v2-types';

export function Block04CopyDiff({ data }: { data: Block04Payload }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold tabular-nums text-[#141414]">
            Clarity {data.clarityBefore} → {data.clarityAfter}
          </span>
          <span className="rounded-full bg-[#FFFFFF] px-3 py-1 type-caption text-[#707070] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
            Angle: {data.angle}
          </span>
        </div>
        <CopyPillButton text={data.jsxSnippet} label="Copy JSX Hero" variant="primary" />
      </div>

      {/* Before / After Diff */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[24px] bg-[#4040400F] p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="inline-flex rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption font-semibold text-[#707070]">
              - BEFORE
            </span>
            <p className="type-h4 mt-4 text-[#707070]">{data.beforeHero}</p>
            <p className="type-body-sm mt-3 text-[#707070]">{data.beforeSubheadline}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.jargonFlags.map((flag) => (
              <span
                key={flag.term}
                className="rounded-full bg-[#FFFFFF] px-2.5 py-1 type-caption line-through text-[#707070] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]"
              >
                {flag.term}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1.5px_#141414] flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-full bg-[#141414] px-2.5 py-0.5 type-caption font-semibold text-[#FFFFFF]">
                + AFTER
              </span>
              <CopyPillButton text={data.afterHero} label="Copy Headline" variant="ghost" />
            </div>
            <p className="type-h4 mt-4 text-[#141414]">{data.afterHero}</p>
            <p className="type-body-sm mt-3 text-[#707070]">{data.afterSubheadline}</p>
          </div>
          <ul className="space-y-2 border-t border-[#141414]/[0.06] pt-4">
            {data.outcomeBullets.map((bullet) => (
              <li key={bullet} className="type-body-sm flex items-start gap-2 text-[#141414]">
                <span className="font-semibold">✓</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Jargon replacement table + Platform gaps */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-x-auto rounded-[24px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] lg:col-span-7">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#141414]/[0.08] type-caption text-[#707070]">
                <th className="px-5 py-3 font-semibold">Flagged Term</th>
                <th className="px-5 py-3 font-semibold">Why It Fails</th>
                <th className="px-5 py-3 font-semibold">Replacement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/[0.06]">
              {data.jargonFlags.map((flag) => (
                <tr key={flag.term}>
                  <td className="px-5 py-3 type-caption font-semibold line-through text-[#707070]">
                    {flag.term}
                  </td>
                  <td className="px-5 py-3 type-caption text-[#707070]">{flag.whyItFails}</td>
                  <td className="px-5 py-3 type-caption font-semibold text-[#141414]">
                    {flag.replacement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[24px] bg-[#4040400F] p-6 lg:col-span-5">
          <h4 className="type-label-sm text-[#141414]">Platform Conversion Gaps</h4>
          <ul className="mt-4 space-y-2.5">
            {data.platformGaps.map((gap) => (
              <li key={gap} className="type-body-sm flex items-start gap-2 text-[#707070]">
                <span className="text-[#141414] font-semibold">→</span>
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
