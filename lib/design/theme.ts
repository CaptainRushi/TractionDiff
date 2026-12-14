export const TACTILE_THEME = {
  ivory: '#FAF8F5',
  stone: '#F1EFEA',
  card: '#FFFFFF',
  border: '#E5E0D8',
  espresso: '#1C1B18',
  slate: '#5C584F',
  taupe: '#8A8479',
  cobalt: '#3558A8',
  coral: '#E05A3A',
  teal: '#2A7B6F',
  marigold: '#E5A93B',
} as const;

export const AGENT_TONES = {
  evaluator_agent: 'text-info-text bg-info-tint',
  competitor_agent: 'text-danger-text bg-danger-tint',
  strategist_agent: 'text-success-text bg-success-tint',
  scraper_agent: 'text-warning-text bg-warning-tint',
  copywriter_agent: 'text-info-text bg-info-tint',
  tools_critic_agent: 'text-success-text bg-success-tint',
} as const;

export function auditTone(score: number): 'bg-success' | 'bg-warning' | 'bg-danger' {
  return score >= 75 ? 'bg-success' : score >= 50 ? 'bg-warning' : 'bg-danger';
}
