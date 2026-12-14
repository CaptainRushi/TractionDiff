import type { Block05Payload } from '@/lib/design/v2-types';

export function Block05Strategy({ data }: { data: Block05Payload }) {
  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-muted p-6 sm:p-8">
        <span className="type-caption uppercase tracking-[0.06em] text-muted-foreground">
          Positioning Statement
        </span>
        <blockquote className="type-h4 mt-3 text-foreground">
          “{data.positioningStatement}”
        </blockquote>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]">
          <h4 className="type-label-sm mb-4 text-foreground">Weekly Marketing Tactics</h4>
          <ul className="space-y-4">
            {data.weeklyTactics.map((item) => (
              <li
                key={item.tactic}
                className="border-t border-foreground/[0.06] pt-4 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="type-label-sm text-foreground">{item.tactic}</span>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 type-caption text-foreground">
                    {item.cadence}
                  </span>
                </div>
                <p className="type-caption mt-1 text-muted-foreground">Signal: {item.expectedSignal}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]">
          <h4 className="type-label-sm mb-4 text-foreground">Product Strategy Upgrades</h4>
          <ul className="space-y-4">
            {data.productUpgrades.map((item) => (
              <li
                key={item.upgrade}
                className="border-t border-foreground/[0.06] pt-4 first:border-t-0 first:pt-0"
              >
                <p className="type-label-sm text-foreground">{item.upgrade}</p>
                <p className="type-body-sm mt-1 text-muted-foreground">{item.impact}</p>
                <p className="type-caption mt-1.5 font-mono text-ink-muted">{item.sourceHint}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1.5px_var(--foreground)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-foreground px-3 py-1 type-caption font-semibold text-card">
            Free Side-Car Lead Magnet Idea
          </span>
          <span className="type-caption text-muted-foreground">{data.leadMagnet.format}</span>
        </div>
        <h4 className="type-h4 mt-4 text-foreground">{data.leadMagnet.title}</h4>
        <p className="type-body-sm mt-2 text-muted-foreground">{data.leadMagnet.whyItConverts}</p>
        <p className="type-caption mt-3 font-semibold text-foreground">
          → First Step: {data.leadMagnet.firstStep}
        </p>
      </div>
    </div>
  );
}
