import type { Block06Payload } from '@/lib/design/v2-types';

export function Block06GrowthRetention({ data }: { data: Block06Payload }) {
  return (
    <div className="space-y-6">
      {/* 0 -> 10 -> 100 User Phases */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.userPhases.map((phase) => (
          <div key={phase.phase} className="rounded-[24px] bg-[#4040400F] p-5 flex flex-col gap-3">
            <span className="self-start rounded-full bg-[#141414] px-3 py-1 type-caption font-semibold tabular-nums text-[#FFFFFF]">
              {phase.phase}
            </span>
            <h4 className="type-label-sm text-[#141414]">{phase.goal}</h4>
            <ul className="space-y-2">
              {phase.actions.map((action) => (
                <li key={action} className="type-body-sm flex items-start gap-2 text-[#707070]">
                  <span className="text-[#141414]">·</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Sales Conversion Levers */}
      <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
        <h4 className="type-label-sm mb-4 text-[#141414]">Sales Conversion Levers</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {data.conversionLevers.map((lever) => (
            <div key={lever.lever} className="rounded-[20px] bg-[#4040400F] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="type-label-sm text-[#141414]">{lever.lever}</span>
                <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption font-semibold tabular-nums text-[#141414]">
                  {lever.metric}
                </span>
              </div>
              <p className="type-body-sm mt-2 text-[#707070]">{lever.change}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Column Retention Timeline + Churn Triggers */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.retentionTimeline.map((step) => (
          <div
            key={step.milestone}
            className="rounded-[24px] bg-[#FFFFFF] p-5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]"
          >
            <p className="type-caption font-semibold text-[#707070]">{step.milestone}</p>
            <h4 className="type-label-sm mt-1.5 text-[#141414]">{step.target}</h4>
            <p className="type-body-sm mt-2 text-[#707070]">{step.action}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[24px] bg-[#4040400F] p-5">
        <h4 className="type-label-sm text-[#141414]">Churn Recovery Triggers</h4>
        <ul className="mt-3 space-y-1.5">
          {data.churnTriggers.map((trigger) => (
            <li key={trigger} className="type-body-sm text-[#707070]">
              → {trigger}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
