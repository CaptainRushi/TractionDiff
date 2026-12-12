import { SourceChip } from '@/components/shared/source-chip';
import type { Block01Payload } from '@/lib/design/v2-types';

const CATEGORY_SYMBOL: Record<'differentiator' | 'table_stakes' | 'missing_gap', string> = {
  differentiator: '+ Differentiator',
  table_stakes: '· Table Stakes',
  missing_gap: '! Missing Gap',
};

export function Block01XRay({ data }: { data: Block01Payload }) {
  return (
    <div className="space-y-8">
      {/* Stack & plain-English summary */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {data.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold text-[#141414]"
            >
              {tech}
            </span>
          ))}
        </div>
        <p className="type-body-md max-w-3xl text-[#141414]">{data.summary}</p>
      </div>

      {/* Hairline table of extracted features with clickable source_ref */}
      <div className="overflow-x-auto rounded-[24px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-[#141414]/[0.08] type-caption text-[#707070]">
              <th className="px-5 py-3.5 font-semibold">Capability</th>
              <th className="px-5 py-3.5 font-semibold">Type</th>
              <th className="px-5 py-3.5 font-semibold">Buyer Outcome</th>
              <th className="px-5 py-3.5 font-semibold">Source Ref</th>
              <th className="px-5 py-3.5 text-right font-semibold">Conf.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141414]/[0.06]">
            {data.features.map((feature) => (
              <tr key={`${feature.name}-${feature.sourceRef}`} className="align-top">
                <td className="px-5 py-4">
                  <p className="type-label-sm text-[#141414]">{feature.name}</p>
                  <p className="type-caption mt-1 text-[#707070]">{feature.technicalDetail}</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={
                      feature.category === 'differentiator'
                        ? 'inline-flex rounded-full bg-[#141414] px-2.5 py-0.5 type-caption font-semibold text-[#FFFFFF]'
                        : 'inline-flex rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption text-[#141414]'
                    }
                  >
                    {CATEGORY_SYMBOL[feature.category]}
                  </span>
                </td>
                <td className="px-5 py-4 type-body-sm text-[#707070]">{feature.buyerOutcome}</td>
                <td className="px-5 py-4">
                  <SourceChip source={feature.sourceRef} />
                </td>
                <td className="px-5 py-4 text-right type-caption tabular-nums text-[#707070]">
                  {feature.confidence}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3-Column Micro-ICP Cards */}
      <div>
        <h4 className="type-label-sm mb-3 text-[#707070]">Micro-ICP Profiles</h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.microIcps.map((icp) => (
            <div key={icp.role} className="rounded-[24px] bg-[#4040400F] p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <h5 className="type-label-sm text-[#141414]">{icp.role}</h5>
                <span className="shrink-0 rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption tabular-nums text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                  {icp.budgetBand}
                </span>
              </div>
              <p className="type-body-sm text-[#707070]">{icp.painTrigger}</p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                {icp.wateringHoles.map((hole) => (
                  <span
                    key={hole}
                    className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption text-[#707070]"
                  >
                    {hole}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
