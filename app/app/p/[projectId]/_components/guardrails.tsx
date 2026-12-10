import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { GuardrailsView } from '@/lib/entitlements/redact';
import { ArrowUpRight, Ban } from 'lucide-react';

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
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Channel guardrails</CardTitle>
          <CardDescription>The full matrix is part of the Validation Pass.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border dark:divide-border">
            {SECTIONS.map((section) => (
              <li key={section.key} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{section.label}</span>
                <span className="font-mono text-muted-foreground">{view.counts[section.key]}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  }

  const { go, noGo, spend, traps, tools } = view.data;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowUpRight className="size-4 text-success" />Go here <span className="ml-auto font-mono tabular-nums text-muted-foreground">{go.length}</span>
            </CardTitle>
            <CardDescription>Where this product has signal now.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border dark:divide-border">
              {go.map((item) => (
                <li key={item.channel} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium">{item.channel}</p>
                  <p className="text-sm text-muted-foreground dark:text-muted-foreground">{item.why}</p>
                  <p className="rounded border border-border bg-muted p-3 text-xs leading-relaxed">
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Ban className="size-4 text-danger" />Not yet <span className="ml-auto font-mono tabular-nums text-muted-foreground">{noGo.length}</span>
            </CardTitle>
            <CardDescription>Poor use of time or money at this stage.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border dark:divide-border">
              {noGo.map((item) => (
                <li key={item.channel} className="space-y-1 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium">{item.channel}</p>
                  <p className="text-sm text-muted-foreground dark:text-muted-foreground">{item.why_not_now}</p>
                  <p className="text-xs text-muted-foreground">Reconsider when: {item.reconsider_when}</p>
                </li>
              ))}
              {noGo.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Spend only when <span className="font-mono text-muted-foreground">{spend.length}</span>
          </CardTitle>
          <CardDescription>Every rule has a prerequisite, a cap and a stop condition.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border dark:divide-border">
            {spend.map((rule) => (
              <li key={rule.spend} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">{rule.spend}</p>
                  <Badge variant="secondary" className="font-mono">
                    cap ${rule.budget_cap_usd}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground dark:text-muted-foreground">
                  Only when: {rule.prerequisite}
                </p>
                <p className="text-xs text-warning-text dark:text-warning">
                  Stop: {rule.stop_condition}
                </p>
              </li>
            ))}
            {spend.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Money traps <span className="font-mono text-muted-foreground">{traps.length}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border dark:divide-border">
            {traps.map((trap) => (
              <li key={trap.trap} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium">{trap.trap}</p>
                <p className="font-mono text-xs text-danger-text dark:text-danger">
                  likely cost: {trap.likely_cost}
                </p>
                <p className="text-sm text-muted-foreground dark:text-muted-foreground">
                  Better: {trap.better_use_of_money}
                </p>
              </li>
            ))}
            {traps.length === 0 ? <li className="text-sm text-muted-foreground">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Tool stack <span className="font-mono text-muted-foreground">{tools.length}</span>
          </CardTitle>
          <CardDescription>Free first; pay only when the trigger is real.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto" role="region" aria-label="Recommended tool stack" tabIndex={0}>
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground dark:border-border">
                <th className="py-2 pr-3 font-medium">Job</th>
                <th className="py-2 pr-3 font-medium">Free choice</th>
                <th className="py-2 font-medium">Paid upgrade when</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-border">
              {tools.map((tool) => (
                <tr key={tool.job}>
                  <td className="py-2 pr-3">{tool.job}</td>
                  <td className="py-2 pr-3 text-muted-foreground dark:text-muted-foreground">{tool.free_choice}</td>
                  <td className="py-2 font-mono text-xs text-muted-foreground">{tool.paid_upgrade_trigger}</td>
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
