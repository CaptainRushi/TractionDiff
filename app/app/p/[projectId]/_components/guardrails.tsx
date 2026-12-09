import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChannelItemSchema,
  DeadZoneChannelSchema,
  MoneyTrapSchema,
  SpendRuleSchema,
  ToolStackItemSchema,
} from '@/lib/ai/schemas';
import type { Database } from '@/lib/supabase/types';

type Row = Database['public']['Tables']['channel_guardrails']['Row'];

const parseList = <T extends z.ZodType>(schema: T, value: unknown): z.infer<T>[] => {
  const parsed = z.array(schema).safeParse(value);
  return parsed.success ? parsed.data : [];
};

export function Guardrails({ guardrails }: { guardrails: Row | null }) {
  if (!guardrails) {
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

  const go = parseList(ChannelItemSchema, guardrails.high_signal_channels);
  const noGo = parseList(DeadZoneChannelSchema, guardrails.dead_zone_channels);
  const spend = parseList(SpendRuleSchema, guardrails.smart_spend_rules);
  const traps = parseList(MoneyTrapSchema, guardrails.money_traps);
  const tools = parseList(ToolStackItemSchema, guardrails.tool_stack);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-emerald-700 dark:text-emerald-400">
              Go <span className="font-mono text-zinc-500">{go.length}</span>
            </CardTitle>
            <CardDescription>Where this product has signal now.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {go.map((item) => (
                <li key={item.channel} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium">{item.channel}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.why}</p>
                  <p className="rounded border border-emerald-200 bg-emerald-50 p-2 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                    First: {item.first_action}
                  </p>
                  <p className="font-mono text-xs text-zinc-500">
                    success: {item.success_threshold}
                  </p>
                </li>
              ))}
              {go.length === 0 ? <li className="text-sm text-zinc-500">None stored.</li> : null}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base text-red-700 dark:text-red-400">
              Do not go <span className="font-mono text-zinc-500">{noGo.length}</span>
            </CardTitle>
            <CardDescription>Poor use of time or money at this stage.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {noGo.map((item) => (
                <li key={item.channel} className="space-y-1 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium">{item.channel}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.why_not_now}</p>
                  <p className="text-xs text-zinc-500">Reconsider when: {item.reconsider_when}</p>
                </li>
              ))}
              {noGo.length === 0 ? <li className="text-sm text-zinc-500">None stored.</li> : null}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Spend only when <span className="font-mono text-zinc-500">{spend.length}</span>
          </CardTitle>
          <CardDescription>Every rule has a prerequisite, a cap and a stop condition.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {spend.map((rule) => (
              <li key={rule.spend} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">{rule.spend}</p>
                  <Badge variant="secondary" className="font-mono">
                    cap ${rule.budget_cap_usd}
                  </Badge>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Only when: {rule.prerequisite}
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-500">
                  Stop: {rule.stop_condition}
                </p>
              </li>
            ))}
            {spend.length === 0 ? <li className="text-sm text-zinc-500">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Money traps <span className="font-mono text-zinc-500">{traps.length}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {traps.map((trap) => (
              <li key={trap.trap} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium">{trap.trap}</p>
                <p className="font-mono text-xs text-red-600 dark:text-red-400">
                  likely cost: {trap.likely_cost}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Better: {trap.better_use_of_money}
                </p>
              </li>
            ))}
            {traps.length === 0 ? <li className="text-sm text-zinc-500">None stored.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Tool stack <span className="font-mono text-zinc-500">{tools.length}</span>
          </CardTitle>
          <CardDescription>Free first; pay only when the trigger is real.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
                <th className="py-2 pr-3 font-medium">Job</th>
                <th className="py-2 pr-3 font-medium">Free choice</th>
                <th className="py-2 font-medium">Paid upgrade when</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {tools.map((tool) => (
                <tr key={tool.job}>
                  <td className="py-2 pr-3">{tool.job}</td>
                  <td className="py-2 pr-3 text-zinc-600 dark:text-zinc-400">{tool.free_choice}</td>
                  <td className="py-2 font-mono text-xs text-zinc-500">{tool.paid_upgrade_trigger}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {tools.length === 0 ? <p className="text-sm text-zinc-500">None stored.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
