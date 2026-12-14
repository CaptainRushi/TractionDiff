import type { Block06Payload } from '@/lib/design/v2-types';

export function Block06GrowthRetention({ data }: { data: Block06Payload }) {
  return (
    <div className="space-y-6">
      {/* 0 -> 10 -> 100 User Phases */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.userPhases.map((phase) => (
          <div key={phase.phase} className="rounded-[24px] bg-muted p-5 flex flex-col gap-3">
            <span className="self-start rounded-full bg-foreground px-3 py-1 type-caption font-semibold tabular-nums text-card">
              {phase.phase}
            </span>
            <h4 className="type-label-sm text-foreground">{phase.goal}</h4>
            <ul className="space-y-2">
              {phase.actions.map((action) => (
                <li key={action} className="type-body-sm flex items-start gap-2 text-muted-foreground">
                  <span className="text-foreground">·</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Sales Conversion Levers */}
      <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]">
        <h4 className="type-label-sm mb-4 text-foreground">Sales Conversion Levers</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {data.conversionLevers.map((lever) => (
            <div key={lever.lever} className="rounded-[20px] bg-muted p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="type-label-sm text-foreground">{lever.lever}</span>
                <span className="rounded-full bg-card px-2.5 py-0.5 type-caption font-semibold tabular-nums text-foreground">
                  {lever.metric}
                </span>
              </div>
              <p className="type-body-sm mt-2 text-muted-foreground">{lever.change}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Column Retention Timeline + Churn Triggers */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.retentionTimeline.map((step) => (
          <div
            key={step.milestone}
            className="rounded-[24px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)]"
          >
            <p className="type-caption font-semibold text-muted-foreground">{step.milestone}</p>
            <h4 className="type-label-sm mt-1.5 text-foreground">{step.target}</h4>
            <p className="type-body-sm mt-2 text-muted-foreground">{step.action}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[24px] bg-muted p-5">
        <h4 className="type-label-sm text-foreground">Churn Recovery Triggers</h4>
        <ul className="mt-3 space-y-1.5">
          {data.churnTriggers.map((trigger) => (
            <li key={trigger} className="type-body-sm text-muted-foreground">
              → {trigger}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
