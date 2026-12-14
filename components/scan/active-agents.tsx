import { Blocks, Compass, GitCompareArrows, PenLine, Radio, ScanLine } from 'lucide-react';
import type { AgentName } from '@/lib/ai/schemas';
import { AGENT_TONES } from '@/lib/design/theme';

export type AgentActivity = { tool: string | null; target: string | null; eventId?: number };

const AGENTS = {
  evaluator_agent: { name: 'Evaluator', icon: ScanLine, working: 'Reading product evidence' },
  competitor_agent: { name: 'Competitor', icon: GitCompareArrows, working: 'Comparing products' },
  strategist_agent: { name: 'Strategist', icon: Compass, working: 'Prioritizing growth actions' },
  scraper_agent: { name: 'Buyer radar', icon: Radio, working: 'Finding buyer signals' },
  copywriter_agent: { name: 'Copywriter', icon: PenLine, working: 'Writing report drafts' },
  tools_critic_agent: { name: 'Tools critic', icon: Blocks, working: 'Matching tools to gaps' },
} satisfies Record<AgentName, { name: string; icon: typeof ScanLine; working: string }>;

const TOOL_LABELS: Record<string, string> = {
  read_repo_artifact: 'Reading a repository file',
  web_search: 'Searching the web',
  scrape_web_page: 'Reading a public page',
  scrape_x_posts: 'Searching public posts',
  scrape_reddit_posts: 'Searching Reddit',
  scrape_hn_posts: 'Searching Hacker News',
  scrape_threads_posts: 'Searching Threads',
  scrape_indiehackers_posts: 'Searching Indie Hackers',
  read_reddit_thread: 'Reading a buyer discussion',
  query_tools_catalog: 'Checking the tool catalog',
  check_jargon_and_slop: 'Reviewing draft language',
};

export function ActiveAgents({ agents }: { agents: Partial<Record<AgentName, AgentActivity>> }) {
  const active = (Object.keys(AGENTS) as AgentName[]).filter((name) => agents[name]);
  if (!active.length) return null;

  return (
    <section aria-labelledby="active-agents-title" className="border-t border-border px-4 py-4 sm:px-6">
      <h3 id="active-agents-title" className="mb-3 text-sm font-semibold text-foreground">Active agents</h3>
      <ul aria-live="polite" aria-relevant="additions text" className="grid gap-2 sm:grid-cols-2">
        {active.map((name) => {
          const { name: label, icon: Icon, working } = AGENTS[name];
          const { tool, target, eventId } = agents[name]!;
          return (
            <li key={name} className="flex min-w-0 items-start gap-3 rounded-[18px] bg-muted/60 p-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
              <span className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl ${AGENT_TONES[name]}`} aria-hidden="true">
                <Icon className="size-4" />
                <span className="agent-scan-line absolute inset-x-1.5 top-1/2 h-px rounded-full bg-current opacity-70" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <div key={eventId ?? tool ?? 'start'} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{tool ? TOOL_LABELS[tool] ?? working : working}</p>
                  {target && <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">{target}</p>}
                </div>
              </div>
              <span className="agent-status-dot mt-1.5 size-1.5 shrink-0 rounded-full bg-foreground" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
