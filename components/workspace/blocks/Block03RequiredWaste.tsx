import type { Block03Payload } from '@/lib/design/v2-types';

export function Block03RequiredWaste({ data }: { data: Block03Payload }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* + REQUIRED TO WIN */}
      <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1.5px_#141414]">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h4 className="type-label-sm text-[#141414]">+ REQUIRED TO WIN</h4>
          <span className="rounded-full bg-[#141414] px-2.5 py-0.5 type-caption font-semibold text-[#FFFFFF] tabular-nums">
            {data.required.length} items
          </span>
        </div>
        <ul className="space-y-4">
          {data.required.map((item) => (
            <li
              key={item.title}
              className="border-t border-[#141414]/[0.06] pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="type-label-sm text-[#141414]">+ {item.title}</p>
                <span
                  className={
                    item.priority === 'Critical'
                      ? 'shrink-0 rounded-full bg-[#141414] px-2.5 py-0.5 type-caption font-semibold text-[#FFFFFF]'
                      : 'shrink-0 rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption font-semibold text-[#141414]'
                  }
                >
                  {item.priority}
                </span>
              </div>
              <p className="type-body-sm mt-1.5 text-[#707070]">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* - WASTE TO IMPLEMENT NOW */}
      <div className="rounded-[24px] bg-[#4040400F] p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h4 className="type-label-sm text-[#707070]">- WASTE TO IMPLEMENT NOW</h4>
          <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption font-semibold text-[#141414] tabular-nums shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
            -{data.waste.reduce((sum, item) => sum + item.hoursSaved, 0)}h saved
          </span>
        </div>
        <ul className="space-y-4">
          {data.waste.map((item) => (
            <li
              key={item.title}
              className="border-t border-[#141414]/[0.06] pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="type-label-sm line-through text-[#707070]">{item.title}</p>
                <span className="shrink-0 rounded-full bg-[#FFFFFF] px-2.5 py-0.5 type-caption font-semibold tabular-nums text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                  -{item.hoursSaved}h saved
                </span>
              </div>
              <p className="type-body-sm mt-1.5 text-[#707070]">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
