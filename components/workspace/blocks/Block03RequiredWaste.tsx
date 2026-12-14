import type { Block03Payload } from '@/lib/design/v2-types';

export function Block03RequiredWaste({ data }: { data: Block03Payload }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* + REQUIRED TO WIN */}
      <div className="rounded-[24px] border border-[#B8DDD7] bg-success-tint p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h4 className="type-label-sm text-success-text">+ REQUIRED TO WIN</h4>
          <span className="rounded-full bg-foreground px-2.5 py-0.5 type-caption font-semibold text-card tabular-nums">
            {data.required.length} items
          </span>
        </div>
        <ul className="space-y-4">
          {data.required.map((item) => (
            <li
              key={item.title}
              className="border-t border-foreground/[0.06] pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="type-label-sm text-foreground">+ {item.title}</p>
                <span
                  className={
                    item.priority === 'Critical'
                      ? 'shrink-0 rounded-full bg-foreground px-2.5 py-0.5 type-caption font-semibold text-card'
                      : 'shrink-0 rounded-full bg-muted px-2.5 py-0.5 type-caption font-semibold text-foreground'
                  }
                >
                  {item.priority}
                </span>
              </div>
              <p className="type-body-sm mt-1.5 text-muted-foreground">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* - WASTE TO IMPLEMENT NOW */}
      <div className="rounded-[24px] border border-[#F5C6BC] bg-danger-tint p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h4 className="type-label-sm text-danger-text">- WASTE TO IMPLEMENT NOW</h4>
          <span className="rounded-full bg-card px-2.5 py-0.5 type-caption font-semibold text-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)]">
            -{data.waste.reduce((sum, item) => sum + item.hoursSaved, 0)}h saved
          </span>
        </div>
        <ul className="space-y-4">
          {data.waste.map((item) => (
            <li
              key={item.title}
              className="border-t border-foreground/[0.06] pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="type-label-sm line-through text-muted-foreground">{item.title}</p>
                <span className="shrink-0 rounded-full bg-card px-2.5 py-0.5 type-caption font-semibold tabular-nums text-foreground shadow-[inset_0_0_0_1px_var(--border)]">
                  -{item.hoursSaved}h saved
                </span>
              </div>
              <p className="type-body-sm mt-1.5 text-muted-foreground">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
