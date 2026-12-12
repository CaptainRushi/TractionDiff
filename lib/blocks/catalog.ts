import type { BlockKey } from '@/lib/ai/schemas';

export const BLOCKS = [
  { key: 'block_01_xray', title: 'Product & tech stack X-ray', short: 'Product X-ray', premium: false, animation: 'code_beam' },
  { key: 'block_02_audit_100', title: '100-point audit & failure diagnosis', short: '100-point audit', premium: false, animation: 'shield_pulse' },
  { key: 'block_03_feature_triage', title: 'Required vs. waste features', short: 'Feature triage', premium: true, animation: 'code_beam' },
  { key: 'block_04_gaps_diff', title: 'Product gaps & copy diff', short: 'Copy diff', premium: true, animation: 'diff_morph' },
  { key: 'block_05_strategy', title: 'Marketing & product strategy', short: 'Strategy', premium: true, animation: 'code_beam' },
  { key: 'block_06_growth_retention', title: 'Get users, grow sales & retain them', short: 'Growth & retention', premium: true, animation: 'radar_sweep' },
  { key: 'block_07_ads_cold_dm', title: 'Ads & cold DM playbook', short: 'Ads & cold DMs', premium: true, animation: 'radar_sweep' },
  { key: 'block_08_sample_posts', title: 'Platform-ready sample posts', short: 'Sample posts', premium: true, animation: 'diff_morph' },
  { key: 'block_09_radar_communities', title: 'Live buyer threads & niche communities', short: 'Live buyers', premium: true, animation: 'radar_sweep' },
  { key: 'block_10_tools_stack', title: 'Recommended tools for your stack', short: 'Tools stack', premium: false, animation: 'tool_orbit' },
  { key: 'block_11_ai_playbook', title: 'How to use AI to build & grow', short: 'AI playbook', premium: true, animation: 'code_beam' },
  { key: 'block_12_competitor_matrix', title: 'Competitor comparison', short: 'Competitor comparison', premium: true, animation: 'competitor_diff' },
] as const satisfies readonly { key: BlockKey; title: string; short: string; premium: boolean; animation: string }[];

export const PILLAR_WEIGHTS = {
  domain_name: 10, ui_ux_design: 15, feature_strength: 15, security_posture: 15,
  terms_and_conditions: 10, privacy_policy: 10, positioning_clarity: 15, distribution_readiness: 10,
} as const;
