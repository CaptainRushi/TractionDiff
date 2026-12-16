import { BLOCK_SCHEMAS, Block02Audit100Schema, type BlockKey } from '@/lib/ai/schemas';
import type { ReportSnapshot } from '@/lib/blocks/view';
import type { ExportIntake } from './types';

function escapeCell(value: string): string {
  return value.replaceAll('|', '\\|').replace(/\r?\n+/g, ' ').trim();
}

export function extractOverallScore(snapshot: ReportSnapshot): number | null {
  const auditBlock = snapshot.blocks.find((block) => block.key === 'block_02_audit_100');
  if (!auditBlock || auditBlock.locked || !auditBlock.payload) return null;
  const parsed = Block02Audit100Schema.safeParse(auditBlock.payload);
  return parsed.success ? parsed.data.overall_score : null;
}

function renderRecommendations(
  title: string,
  items: Array<{ title: string; reason: string; action: string; source_refs: string[] }>,
): string[] {
  if (!items.length) return [];
  const lines = [`### ${title}`];
  for (const item of items) {
    lines.push(`- **${item.title}**: ${item.reason}`);
    lines.push(`  - *Action:* ${item.action}`);
    if (item.source_refs.length) lines.push(`  - *Evidence:* ${item.source_refs.join(', ')}`);
  }
  return lines;
}

function renderUnlockedBlock(key: BlockKey, payload: unknown, snapshot: ReportSnapshot): string[] {
  const parsed = BLOCK_SCHEMAS[key].safeParse(payload);
  if (!parsed.success) return ['_Section payload unavailable._'];

  switch (key) {
    case 'block_01_xray': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_01_xray.parse>;
      const lines = [
        `**Product Summary:** ${data.product_summary}`,
        `**Detected Price Point:** ${data.price_point}`,
        '',
      ];
      if (data.detected_stack.length) {
        lines.push('### Detected Tech Stack');
        for (const item of data.detected_stack) {
          lines.push(`- **${item.name}** (${item.category}) — \`${item.source_ref}\``);
        }
        lines.push('');
      }
      if (data.features.length) {
        lines.push('### Extracted Features', '| Feature | Category | Buyer Outcome | Confidence | Source |', '| --- | --- | --- | --- | --- |');
        for (const f of data.features) {
          lines.push(`| ${escapeCell(f.feature_name)} | ${f.category} | ${escapeCell(f.buyer_outcome)} | ${f.confidence}% | ${escapeCell(f.source_ref)} |`);
        }
        lines.push('');
      }
      lines.push('### Micro-ICPs');
      for (const icp of data.micro_icps) {
        lines.push(`- **${icp.job_title}** (${icp.budget_band_usd_month}): ${icp.daily_pain_trigger} · Search: \`${icp.search_phrase}\``);
      }
      if (data.radar_keywords.length) {
        lines.push('', `**Radar Keywords:** ${data.radar_keywords.join(', ')}`);
      }
      return lines;
    }
    case 'block_02_audit_100': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_02_audit_100.parse>;
      const lines = [
        `**Overall Score:** ${data.overall_score}/100 — **${data.verdict_label}**`,
        '',
        '| Pillar | Score | Confidence | Evidence | Fix |',
        '| --- | --- | --- | --- | --- |',
      ];
      for (const [pillar, value] of Object.entries(data.pillar_scores)) {
        lines.push(`| ${pillar.replaceAll('_', ' ')} | ${value.score} | ${value.confidence} | ${escapeCell(value.evidence)} | ${escapeCell(value.fix)} |`);
      }
      lines.push('', ...renderRecommendations('Failure Root Causes', data.root_causes));
      return lines;
    }
    case 'block_03_feature_triage': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_03_feature_triage.parse>;
      const lines = [
        ...renderRecommendations('Required to Win', data.required_to_win),
        '',
        ...renderRecommendations('Keep & Polish', data.keep_and_polish),
        '',
      ];
      if (data.waste_to_implement_now.length) {
        lines.push('### Waste to Implement Now');
        for (const item of data.waste_to_implement_now) {
          lines.push(`- **${item.title}** (~${item.estimated_hours_saved}h saved): ${item.reason} *Action:* ${item.action}`);
        }
      }
      return lines;
    }
    case 'block_04_gaps_diff': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_04_gaps_diff.parse>;
      const lines = [
        `**Clarity Score:** ${data.clarity_before}/100 -> ${data.clarity_after}/100`,
        '',
        '### Copy Before vs. After',
        `- **Original Hero:** ${data.original_hero}`,
        ...(data.original_subheadline ? [`- **Original Subheadline:** ${data.original_subheadline}`] : []),
        `- **Rewritten Hero:** ${data.rewritten_hero}`,
        `- **Rewritten Subheadline:** ${data.rewritten_subheadline}`,
        ...data.rewritten_bullets.map((b, i) => `  ${i + 1}. ${b}`),
        '',
        '```tsx',
        `<h1>${data.rewritten_hero}</h1>`,
        `<p>${data.rewritten_subheadline}</p>`,
        '<ul>',
        ...data.rewritten_bullets.map((b) => `  <li>${b}</li>`),
        '</ul>',
        '```',
      ];
      if (data.jargon_flags.length) {
        lines.push('', '### Jargon Flags', '| Term | Why It Fails | Replacement |', '| --- | --- | --- |');
        for (const flag of data.jargon_flags) {
          lines.push(`| ${escapeCell(flag.term)} | ${escapeCell(flag.why_it_fails)} | ${escapeCell(flag.replacement)} |`);
        }
      }
      lines.push('', ...renderRecommendations('Platform Gaps vs. Market', data.platform_gaps_vs_market));
      return lines;
    }
    case 'block_05_strategy': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_05_strategy.parse>;
      return [
        `**Positioning Statement:** ${data.positioning_statement}`,
        '',
        ...renderRecommendations('Marketing Strategy', data.marketing_strategy),
        '',
        ...renderRecommendations('Product Upgrades', data.product_upgrades),
        '',
        '### Pricing & Offer',
        `- **Pricing Ladder:** ${data.pricing_and_offer.pricing_ladder}`,
        `- **Risk Reversal:** ${data.pricing_and_offer.risk_reversal}`,
        `- **Free Side-Car Lead Magnet:** ${data.pricing_and_offer.lead_magnet}`,
        '',
        `**Market Feedback Loop:** ${data.market_feedback_loop}`,
      ];
    }
    case 'block_06_growth_retention': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_06_growth_retention.parse>;
      const lines = ['### Acquisition Roadmap'];
      for (const step of data.acquisition) {
        lines.push(`- **${step.milestone} (${step.channel}):** ${step.exact_action} — *Measure:* ${step.success_measure}`);
      }
      lines.push(
        '',
        ...renderRecommendations('Sales Multipliers', data.sales_multipliers),
        '',
        '### Retention Loop',
        `- **Day 1:** ${data.retention.day_1}`,
        `- **Day 7:** ${data.retention.day_7}`,
        `- **Day 30:** ${data.retention.day_30}`,
        `- **Churn Recovery Triggers:** ${data.retention.churn_recovery_triggers.join('; ')}`,
      );
      return lines;
    }
    case 'block_07_ads_cold_dm': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_07_ads_cold_dm.parse>;
      const lines = [
        ...renderRecommendations('Free Organic Plays', data.free_organic_plays),
        '',
        '### Paid Ads Guardrails',
        '| Network | Budget Cap (USD) | Prerequisite | Targeting | Headline | Stop-Loss Rule |',
        '| --- | --- | --- | --- | --- | --- |',
        ...data.paid_ads.map(
          (ad) => `| ${ad.network} | $${ad.budget_cap_usd} | ${escapeCell(ad.prerequisite)} | ${escapeCell(ad.targeting)} | ${escapeCell(ad.headline)} | ${escapeCell(ad.stop_loss_rule)} |`,
        ),
        '',
        '### Cold DM Rules',
        ...data.cold_dm_rules.map((r) => `- ${r}`),
        '',
        '### Cold DM Scripts',
      ];
      for (const script of data.scripts) {
        lines.push(`#### ${script.platform} — ${script.scenario}`, '```text', ...script.opening_lines, '', `Day 4 follow-up: ${script.follow_up_day_4}`, '```');
      }
      return lines;
    }
    case 'block_08_sample_posts': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_08_sample_posts.parse>;
      return [
        '### X Thread',
        '```text',
        data.x.hook,
        '',
        ...data.x.posts.map((p, i) => `${i + 1}/ ${p}`),
        '```',
        '### Threads Post',
        '```text',
        data.threads,
        '```',
        `### Reddit (${data.reddit.subreddits.join(', ')})`,
        `**Title:** ${data.reddit.title}`,
        '```text',
        data.reddit.body,
        '```',
        `*Mod Safety Note:* ${data.reddit.mod_safety_note}`,
        '',
        '### Hacker News (Show HN)',
        `**Title:** ${data.hacker_news.title}`,
        '```text',
        data.hacker_news.first_comment,
        '```',
        '### Product Hunt Kit',
        `- **Tagline:** ${data.product_hunt.tagline}`,
        `- **Description:** ${data.product_hunt.description}`,
        `- **Gallery Slides:** ${data.product_hunt.gallery_titles.join(' | ')}`,
        '```text',
        data.product_hunt.maker_comment,
        '```',
      ];
    }
    case 'block_09_radar_communities': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_09_radar_communities.parse>;
      const lines = ['### Target Communities'];
      for (const c of data.recommended_communities) {
        lines.push(`- **${c.name}** (${c.platform}): ${c.why_buyers_are_there} · *Angle:* ${c.contribution_angle} · *Rules:* ${c.rules_to_check}`);
      }
      if (snapshot.radar.length) {
        lines.push('', '### Qualified Buyer Threads');
        for (const lead of snapshot.radar) {
          lines.push(
            `- **[${(lead.platform ?? 'web').toUpperCase()} · ${lead.score}/100]** ${lead.title ?? 'Buyer thread'}`,
            ...(lead.externalUrl ? [`  - URL: ${lead.externalUrl}`] : []),
            ...(lead.matchedPain ? [`  - Pain: ${lead.matchedPain}`] : []),
            ...(lead.publicReply ? [`  - Draft Reply: ${lead.publicReply}`] : []),
            ...(lead.dm ? [`  - Draft DM: ${lead.dm}`] : []),
          );
        }
      }
      return lines;
    }
    case 'block_10_tools_stack': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_10_tools_stack.parse>;
      const lines = [
        `**Catalog Size:** ${data.catalog_count} tools · **Budget Mode:** ${data.budgetMode ?? 'within_budget'} · **Matching:** ${data.matching_method}`,
        '',
      ];
      const list = data.saasImprovementTools?.length ? data.saasImprovementTools : data.matches;
      if (list.length) {
        lines.push('### SaaS & Stack Recommendations');
        for (const tool of list) {
          lines.push(`- **${tool.name}** (${tool.priority}, ${tool.pricing_model}) — ${tool.why_for_this_saas} ([link](${tool.website_url}))`);
        }
      }
      if (data.creativePlatforms) {
        lines.push('', '### Creative & Growth Platforms');
        for (const [shelf, items] of Object.entries(data.creativePlatforms)) {
          if (!items?.length) continue;
          lines.push(`- **${shelf.replaceAll('_', ' ')}:** ${items.map((t) => `${t.name} (${t.pricing_model})`).join(', ')}`);
        }
      }
      return lines;
    }
    case 'block_11_ai_playbook': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_11_ai_playbook.parse>;
      const lines = [
        ...renderRecommendations('AI Coding Workflow', data.coding_workflow),
        '',
        ...renderRecommendations('Security & Quality Checks', data.security_and_quality_checks),
        '',
        '### Marketing Without Slop',
        '| Task | Wrong Way | Human Review |',
        '| --- | --- | --- |',
        ...data.marketing_without_slop.map((m) => `| ${escapeCell(m.task)} | ${escapeCell(m.wrong_way)} | ${escapeCell(m.human_review)} |`),
      ];
      return lines;
    }
    case 'block_12_competitor_matrix': {
      const data = parsed.data as ReturnType<typeof BLOCK_SCHEMAS.block_12_competitor_matrix.parse>;
      const lines = [`**Category Summary:** ${data.category_summary}`, ''];
      for (const comp of data.competitors) {
        lines.push(
          `### ${comp.name} (${comp.domain} · ${comp.competitor_type})`,
          `- **Pricing:** ${comp.pricing_summary}`,
          `- **Category Fit:** ${comp.category_fit}`,
        );
        if (comp.what_they_do_well.length) {
          lines.push('- **Strengths:** ' + comp.what_they_do_well.map((w) => `${w.strength} (${w.how_it_works_very_well})`).join('; '));
        }
        if (comp.what_they_do_poorly.length) {
          lines.push('- **Weaknesses:** ' + comp.what_they_do_poorly.map((w) => `${w.weakness}: ${w.complaint_evidence}`).join('; '));
        }
        if (comp.side_by_side_rows.length) {
          lines.push('', '| Capability | Your Platform | Competitor | Winner |', '| --- | --- | --- | --- |');
          for (const row of comp.side_by_side_rows) {
            lines.push(`| ${escapeCell(row.capability)} | ${escapeCell(row.your_platform)} | ${escapeCell(row.competitor_platform)} | ${row.winner} |`);
          }
        }
        lines.push('');
      }
      if (data.new_differentiated_features_to_add.length) {
        lines.push('### Differentiated Blue-Ocean Features');
        for (const feat of data.new_differentiated_features_to_add) {
          lines.push(`- **${feat.feature_title}** (~${feat.estimated_build_days}d): ${feat.why_different_from_all_competitors} · *Blueprint:* ${feat.exact_implementation_blueprint}`);
        }
      }
      return lines;
    }
  }
}

export function formatReportAsMarkdown(
  snapshot: ReportSnapshot,
  intake?: ExportIntake | null,
): string {
  const score = extractOverallScore(snapshot);
  const scanDate = snapshot.project.scan_completed_at
    ? snapshot.project.scan_completed_at.slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const tierLabel = snapshot.paid ? 'Validation Pass — Full 12 Blocks' : 'Free Teaser (Blocks 01, 02, 10 + 1 Lead)';

  const lines: string[] = [
    `# TractionDiff Report: ${snapshot.project.name}`,
    '',
    `- **Live URL:** ${snapshot.project.live_url ?? 'Not provided'}`,
    `- **GitHub Repo:** ${snapshot.project.github_repo ? `https://github.com/${snapshot.project.github_repo}` : 'Not provided'}`,
    `- **Scan Date:** ${scanDate}`,
    `- **Overall Score:** ${score !== null ? `${score}/100` : 'Pending'}`,
    `- **Plan Tier:** ${tierLabel}`,
    '',
  ];

  if (intake) {
    lines.push(
      '## Founder Discovery Intake Summary',
      '',
      `- **Elevator Pitch:** ${intake.platform_elevator_pitch}`,
      `- **Target Users:** ${intake.target_users}`,
      `- **Core Problem:** ${intake.core_problem_solved}`,
      `- **Business Model / Stage:** ${intake.business_model} · ${intake.current_stage}`,
      ...(intake.pricing_summary ? [`- **Pricing:** ${intake.pricing_summary}`] : []),
      ...(intake.known_competitors.length ? [`- **Known Competitors:** ${intake.known_competitors.join(', ')}`] : []),
      `- **Biggest Bottleneck:** ${intake.biggest_bottleneck}`,
      ...(intake.channels_tried.length ? [`- **Channels Tried:** ${intake.channels_tried.join(', ')}`] : []),
      `- **Monthly Budget:** $${intake.monthly_marketing_budget_usd}`,
      '',
    );
  }

  snapshot.blocks.forEach((block, index) => {
    const num = String(index + 1).padStart(2, '0');
    lines.push(`## Block ${num}: ${block.title}`, '');
    if (block.locked || block.payload === null) {
      lines.push(
        '> **Locked (Validation Pass — $29):** Unlock all 12 blocks inside TractionDiff to include this section in exports.',
        '',
      );
      return;
    }
    lines.push(...renderUnlockedBlock(block.key, block.payload, snapshot), '');
  });

  if (snapshot.radar.length > 0 || snapshot.teasers.length > 0 || snapshot.hiddenCount > 0) {
    lines.push('## Live Buyer Radar Summary', '');
    for (const lead of snapshot.radar) {
      lines.push(
        `### [${(lead.platform ?? 'web').toUpperCase()} · ${lead.score}/100] ${lead.title ?? 'Buyer thread'}`,
        ...(lead.externalUrl ? [`- **Thread:** ${lead.externalUrl}`] : []),
        ...(lead.snippet ? [`- **Snippet:** ${lead.snippet}`] : []),
        ...(lead.matchedPain ? [`- **Matched Pain:** ${lead.matchedPain}`] : []),
        ...(lead.publicReply ? [`- **Draft Public Reply:** ${lead.publicReply}`] : []),
        ...(lead.dm ? [`- **Draft DM:** ${lead.dm}`] : []),
        '',
      );
    }
    if (!snapshot.paid && (snapshot.teasers.length > 0 || snapshot.hiddenCount > 0)) {
      lines.push(`> **Locked Buyer Threads (${snapshot.teasers.length + snapshot.hiddenCount} additional leads):**`);
      for (const teaser of snapshot.teasers) {
        lines.push(
          `> - [${teaser.platform.toUpperCase()} · ${teaser.pain_intent_score}/100] ${teaser.community_name ?? 'Public thread'} (${teaser.signal_type}) — Locked`,
        );
      }
      lines.push('');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}
