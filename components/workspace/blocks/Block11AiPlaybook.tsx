import { CopyPillButton } from '@/components/shared/copy-pill-button';
import type { Block11Payload } from '@/lib/design/v2-types';

export function Block11AiPlaybook({ data }: { data: Block11Payload }) {
  return (
    <div className="space-y-5">
      {/* 1. AI Coding Guardrails */}
      <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-4">
        <h4 className="type-label-sm text-[#141414]">AI Coding Guardrails for Your Stack</h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.codingGuardrails.map((item) => (
            <div key={item.rule} className="rounded-[20px] bg-[#4040400F] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="type-label-sm text-[#141414]">{item.rule}</p>
                <CopyPillButton text={item.snippet} label="Copy Rule" variant="ghost" />
              </div>
              <pre className="overflow-x-auto rounded-[14px] bg-[#FFFFFF] p-3 font-mono text-xs text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                <code>{item.snippet}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

      {/* 2. AI Security & Quality Traps */}
      <div className="rounded-[24px] bg-[#4040400F] p-6 space-y-4">
        <h4 className="type-label-sm text-[#141414]">AI Security & Quality Traps</h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.securityTraps.map((item) => (
            <div
              key={item.trap}
              className="rounded-[20px] bg-[#FFFFFF] p-4 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]"
            >
              <p className="type-label-sm text-[#141414]">! {item.trap}</p>
              <p className="type-body-sm mt-1.5 text-[#707070]">✓ Check: {item.check}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Wrong AI Way vs Right Human-in-the-Loop Marketing */}
      <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-4">
        <h4 className="type-label-sm text-[#141414]">
          Wrong AI Way vs. Right Human-in-the-Loop Marketing
        </h4>
        <div className="divide-y divide-[#141414]/[0.06]">
          {data.humanLoopComparison.map((row) => (
            <div key={row.wrongAiWay} className="grid grid-cols-1 gap-4 py-4 first:pt-0 last:pb-0 md:grid-cols-2">
              <p className="type-body-sm text-[#707070]">
                <span className="font-semibold text-[#141414]">- Wrong: </span>
                {row.wrongAiWay}
              </p>
              <p className="type-body-sm text-[#141414]">
                <span className="font-semibold">+ Right: </span>
                {row.rightHumanWay}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
