import { describe, expect, it } from 'vitest';
import { AGENT_SQUAD, resolveAgentSquadStates } from '@/components/scan/MobbinScanTelemetryHud';

describe('resolveAgentSquadStates', () => {
  it('marks all 6 agents queued/idle while job is pending', () => {
    const cards = resolveAgentSquadStates({
      status: 'pending',
      isPendingQueue: true,
      mappedIndex: 0,
    });
    expect(cards).toHaveLength(6);
    expect(cards.every((c) => c.state === 'queued' && c.mood === 'idle')).toBe(true);
  });

  it('activates evaluator while reading sources', () => {
    const cards = resolveAgentSquadStates({
      status: 'scanning',
      isPendingQueue: false,
      phaseCode: 'source.repo',
      activeArtifact: 'app/page.tsx',
      mappedIndex: 1,
    });
    expect(cards[0].id).toBe('evaluator_agent');
    expect(cards[0].state).toBe('working');
    expect(cards[0].mood).toBe('working');
    expect(cards[0].detail).toBe('Reading app/page.tsx');
    expect(cards.slice(1).every((c) => c.state === 'queued')).toBe(true);
  });

  it('tracks active agent tool and marks prior agents done', () => {
    const cards = resolveAgentSquadStates({
      status: 'scanning',
      isPendingQueue: false,
      phaseCode: 'scraper_agent.tool',
      agentName: 'scraper_agent',
      toolName: 'scrape_reddit_posts',
      activeArtifact: 'r/SaaS',
      mappedIndex: 5,
    });
    expect(cards.slice(0, 4).every((c) => c.state === 'done' && c.mood === 'success')).toBe(true);
    expect(cards[4].id).toBe('scraper_agent');
    expect(cards[4].state).toBe('working');
    expect(cards[4].mood).toBe('working');
    expect(cards[4].detail).toBe('Searching Reddit: r/SaaS');
    expect(cards[5].state).toBe('queued');
  });

  it('marks all 6 agents done with success mood when finished', () => {
    const cards = resolveAgentSquadStates({
      status: 'ready',
      isPendingQueue: false,
      phaseCode: 'finish',
      mappedIndex: 6,
    });
    expect(cards).toHaveLength(AGENT_SQUAD.length);
    expect(cards.every((c) => c.state === 'done' && c.mood === 'success')).toBe(true);
  });
});
