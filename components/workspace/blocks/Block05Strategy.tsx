import type { Block05Payload } from '@/lib/design/v2-types';

export function Block05Strategy({ data }: { data: Block05Payload }) {
  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-[#4040400F] p-6 sm:p-8">
        <span className="type-caption uppercase tracking-[0.06em] text-[#707070]">
          Positioning Statement
        </span>
        <blockquote className="type-h4 mt-3 text-[#141414]">
          “{data.positioningStatement}”
        </blockquote>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
          <h4 className="type-label-sm mb-4 text-[#141414]">Weekly Marketing Tactics</h4>
          <ul className="space-y-4">
            {data.weeklyTactics.map((item) => (
              <li
                key={item.tactic}
                className="border-t border-[#141414]/[0.06] pt-4 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="type-label-sm text-[#141414]">{item.tactic}</span>
                  <span className="shrink-0 rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption text-[#141414]">
                    {item.cadence}
                  </span>
                </div>
                <p className="type-caption mt-1 text-[#707070]">Signal: {item.expectedSignal}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
          <h4 className="type-label-sm mb-4 text-[#141414]">Product Strategy Upgrades</h4>
          <ul className="space-y-4">
            {data.productUpgrades.map((item) => (
              <li
                key={item.upgrade}
                className="border-t border-[#141414]/[0.06] pt-4 first:border-t-0 first:pt-0"
              >
                <p className="type-label-sm text-[#141414]">{item.upgrade}</p>
                <p className="type-body-sm mt-1 text-[#707070]">{item.impact}</p>
                <p className="type-caption mt-1.5 font-mono text-[#ADADAD]">{item.sourceHint}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1.5px_#141414]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#141414] px-3 py-1 type-caption font-semibold text-[#FFFFFF]">
            Free Side-Car Lead Magnet Idea
          </span>
          <span className="type-caption text-[#707070]">{data.leadMagnet.format}</span>
        </div>
        <h4 className="type-h4 mt-4 text-[#141414]">{data.leadMagnet.title}</h4>
        <p className="type-body-sm mt-2 text-[#707070]">{data.leadMagnet.whyItConverts}</p>
        <p className="type-caption mt-3 font-semibold text-[#141414]">
          → First Step: {data.leadMagnet.firstStep}
        </p>
      </div>
    </div>
  );
}
