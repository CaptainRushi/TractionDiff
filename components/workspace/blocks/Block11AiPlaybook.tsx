import { CopyPillButton } from '@/components/shared/copy-pill-button';
import type { Block11Payload } from '@/lib/design/v2-types';

export function Block11AiPlaybook({ data }: { data: Block11Payload }) {
  return (
    <div className="space-y-5">
      {/* 1. AI Coding Guardrails */}
      <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] space-y-4">
        <h4 className="type-label-sm text-foreground">AI Coding Guardrails for Your Stack</h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.codingGuardrails.map((item) => (
            <div key={item.rule} className="rounded-[20px] bg-muted p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="type-label-sm text-foreground">{item.rule}</p>
                <CopyPillButton text={item.snippet} label="Copy Rule" variant="ghost" />
              </div>
              <pre className="overflow-x-auto rounded-[14px] bg-card p-3 font-mono text-xs text-foreground shadow-[inset_0_0_0_1px_var(--border)]">
                <code>{item.snippet}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

      {/* 2. AI Security & Quality Traps */}
      <div className="rounded-[24px] bg-muted p-6 space-y-4">
        <h4 className="type-label-sm text-foreground">AI Security & Quality Traps</h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.securityTraps.map((item) => (
            <div
              key={item.trap}
              className="rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <p className="type-label-sm text-foreground">! {item.trap}</p>
              <p className="type-body-sm mt-1.5 text-muted-foreground">✓ Check: {item.check}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Wrong AI Way vs Right Human-in-the-Loop Marketing */}
      <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] space-y-4">
        <h4 className="type-label-sm text-foreground">
          Wrong AI Way vs. Right Human-in-the-Loop Marketing
        </h4>
        <div className="divide-y divide-foreground/[0.06]">
          {data.humanLoopComparison.map((row) => (
            <div key={row.wrongAiWay} className="grid grid-cols-1 gap-4 py-4 first:pt-0 last:pb-0 md:grid-cols-2">
              <p className="type-body-sm text-muted-foreground">
                <span className="font-semibold text-foreground">- Wrong: </span>
                {row.wrongAiWay}
              </p>
              <p className="type-body-sm text-foreground">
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
