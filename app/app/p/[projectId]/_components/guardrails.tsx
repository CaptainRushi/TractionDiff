import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { GuardrailsView } from '@/lib/entitlements/redact';

const SECTIONS = [
  { key: 'go', label: 'Go' },
  { key: 'noGo', label: 'Do not go' },
  { key: 'spend', label: 'Spend only when' },
  { key: 'traps', label: 'Money traps' },
  { key: 'tools', label: 'Tool stack' },
] as const;

export function Guardrails({ view }: { view: GuardrailsView | null }) {
  if (!view) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No channel guardrails</CardTitle>
          <CardDescription>
            This scan finished without channel advice. Try a new scan.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!view.data) {
    return (
      <Card className="bg-muted/40">
        <CardHeader>
          <CardTitle className="text-base">Channel guardrails</CardTitle>
          <CardDescription>The full matrix is part of the Validation Pass.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {SECTIONS.map((section) => (
              <li key={section.key} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>{section.label}</span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs tabular-nums text-foreground">
                  {view.counts[section.key]}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  }

  const { go, noGo, spend, traps, tools } = view.data;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="bg-background">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-success-text">
              <span>Go</span>
              <span className="rounded-full bg-success-tint px-2 py-0.5 font-mono text-xs tabular-nums">
                {go.length}
              </span>
            </CardTitle>
            <CardDescription>Where this product has signal now.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {go.map((item) => (
                <li key={item.channel} className="space-y-2.5 py-4 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-foreground">{item.channel}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.why}</p>
                  <p className="rounded-2xl bg-success-tint px-3.5 py-2.5 text-xs font-medium text-success-text">
                    First: {item.first_action}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    success: {item.success_threshold}
                  </p>
                </li>
              ))}
              {go.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-background">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-danger-text">
              <span>Do not go</span>
              <span className="rounded-full bg-danger-tint px-2 py-0.5 font-mono text-xs tabular-nums">
                {noGo.length}
              </span>
            </CardTitle>
            <CardDescription>Poor use of time or money at this stage.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {noGo.map((item) => (
                <li key={item.channel} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-foreground">{item.channel}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.why_not_now}</p>
                  <p className="text-xs text-muted-foreground">Reconsider when: {item.reconsider_when}</p>
                </li>
              ))}
              {noGo.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span>Spend only when</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs tabular-nums text-foreground">
              {spend.length}
            </span>
          </CardTitle>
          <CardDescription>Every rule has a prerequisite, a cap and a stop condition.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {spend.map((rule) => (
              <li key={rule.spend} className="space-y-2 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{rule.spend}</p>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    cap ${rule.budget_cap_usd}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">Only when: {rule.prerequisite}</p>
                <p className="text-xs font-medium text-warning-text">Stop: {rule.stop_condition}</p>
              </li>
            ))}
            {spend.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span>Money traps</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs tabular-nums text-foreground">
              {traps.length}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {traps.map((trap) => (
              <li key={trap.trap} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-foreground">{trap.trap}</p>
                <p className="font-mono text-xs text-danger-text">likely cost: {trap.likely_cost}</p>
                <p className="text-sm text-muted-foreground">Better: {trap.better_use_of_money}</p>
              </li>
            ))}
            {traps.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span>Tool stack</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs tabular-nums text-foreground">
              {tools.length}
            </span>
          </CardTitle>
          <CardDescription>Free first; pay only when the trigger is real.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2.5 pr-4 font-semibold">Job</th>
                <th className="py-2.5 pr-4 font-semibold">Free choice</th>
                <th className="py-2.5 font-semibold">Paid upgrade when</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tools.map((tool) => (
                <tr key={tool.job}>
                  <td className="py-3 pr-4 font-medium text-foreground">{tool.job}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{tool.free_choice}</td>
                  <td className="py-3 font-mono text-xs text-muted-foreground">
                    {tool.paid_upgrade_trigger}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tools.length === 0 ? <p className="text-sm text-muted-foreground">None stored.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
