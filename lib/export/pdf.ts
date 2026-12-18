import {
  BLOCK_SCHEMAS,
  Block01XRaySchema,
  Block02Audit100Schema,
  type BlockKey,
} from '@/lib/ai/schemas';
import { PILLAR_WEIGHTS } from '@/lib/blocks/catalog';
import type { ReportSnapshot } from '@/lib/blocks/view';
import { PdfDocumentBuilder } from './pdf-layout';
import {
  drawTractionDiffMark,
  PDF_COLORS,
  PDF_CONTENT_WIDTH,
  PDF_MARGIN,
  scoreColors,
} from './pdf-theme';
import { sanitizeTextForPdf } from './sanitize';
import type { ExportIntake } from './types';

const BLOCK_ACCENTS: Record<BlockKey, ReturnType<typeof scoreColors>['fg']> = {
  block_01_xray: PDF_COLORS.cobalt,
  block_02_audit_100: PDF_COLORS.coral,
  block_03_feature_triage: PDF_COLORS.teal,
  block_04_gaps_diff: PDF_COLORS.teal,
  block_05_strategy: PDF_COLORS.cobalt,
  block_06_growth_retention: PDF_COLORS.teal,
  block_07_ads_cold_dm: PDF_COLORS.marigoldText,
  block_08_sample_posts: PDF_COLORS.cobalt,
  block_09_radar_communities: PDF_COLORS.marigoldText,
  block_10_tools_stack: PDF_COLORS.teal,
  block_11_ai_playbook: PDF_COLORS.cobalt,
  block_12_competitor_matrix: PDF_COLORS.cobalt,
};

function parseBlock<K extends BlockKey>(key: K, payload: unknown) {
  const parsed = BLOCK_SCHEMAS[key].safeParse(payload);
  return parsed.success ? (parsed.data as ReturnType<(typeof BLOCK_SCHEMAS)[K]['parse']>) : null;
}

function drawCoverAndSummary(
  b: PdfDocumentBuilder,
  snapshot: ReportSnapshot,
  intake?: ExportIntake | null,
): { scanDate: string; detectedStack: string[] } {
  const block01 = snapshot.blocks.find((blk) => blk.key === 'block_01_xray');
  const parsed01 =
    block01 && !block01.locked && block01.payload
      ? Block01XRaySchema.safeParse(block01.payload)
      : null;
  const block02 = snapshot.blocks.find((blk) => blk.key === 'block_02_audit_100');
  const parsed02 =
    block02 && !block02.locked && block02.payload
      ? Block02Audit100Schema.safeParse(block02.payload)
      : null;

  const audit = parsed02?.success ? parsed02.data : null;
  const xray = parsed01?.success ? parsed01.data : null;
  const detectedStack = xray?.detected_stack.map((s) => s.name) ?? [];
  const scanDate = snapshot.project.scan_completed_at
    ? snapshot.project.scan_completed_at.slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const unlockedCount = snapshot.blocks.filter((blk) => !blk.locked && blk.payload !== null).length;

  // Warm Ivory (#FAF8F5) Cover Banner
  const bannerHeight = 132;
  const topY = b.y;
  b.page.drawRectangle({
    x: PDF_MARGIN,
    y: topY - bannerHeight,
    width: PDF_CONTENT_WIDTH,
    height: bannerHeight,
    color: PDF_COLORS.ivory,
    borderColor: PDF_COLORS.border,
    borderWidth: 0.75,
  });
  b.page.drawRectangle({
    x: PDF_MARGIN,
    y: topY - 4,
    width: PDF_CONTENT_WIDTH,
    height: 4,
    color: PDF_COLORS.cobalt,
  });

  drawTractionDiffMark(b.page, PDF_MARGIN + 16, topY - 16, 26);
  b.page.drawText('TractionDiff', {
    x: PDF_MARGIN + 50,
    y: topY - 34,
    size: 14,
    font: b.fonts.sansBold,
    color: PDF_COLORS.espresso,
  });

  const tierText = snapshot.paid
    ? 'VALIDATION PASS — FULL 12 BLOCKS'
    : 'FREE TEASER';
  const tierColors = snapshot.paid
    ? { bg: PDF_COLORS.tealTint, fg: PDF_COLORS.teal }
    : { bg: PDF_COLORS.marigoldTint, fg: PDF_COLORS.marigoldText };
  const tierW = b.fonts.monoMedium.widthOfTextAtSize(tierText, 7.5) + 16;
  b.page.drawRectangle({
    x: PDF_MARGIN + PDF_CONTENT_WIDTH - tierW - 14,
    y: topY - 39,
    width: tierW,
    height: 18,
    color: tierColors.bg,
    borderColor: tierColors.fg,
    borderWidth: 0.5,
  });
  b.page.drawText(tierText, {
    x: PDF_MARGIN + PDF_CONTENT_WIDTH - tierW - 6,
    y: topY - 32,
    size: 7.5,
    font: b.fonts.monoMedium,
    color: tierColors.fg,
  });

  const titleText =
    b.wrapText(`${snapshot.project.name} — 12-Block TractionDiff Dossier`, b.fonts.sansBold, 17, PDF_CONTENT_WIDTH - 32)[0] ??
    snapshot.project.name;
  b.page.drawText(sanitizeTextForPdf(titleText, b.fonts.sansBold), {
    x: PDF_MARGIN + 16,
    y: topY - 68,
    size: 17,
    font: b.fonts.sansBold,
    color: PDF_COLORS.espresso,
  });

  const sourceLine =
    [
      snapshot.project.live_url ? `URL: ${snapshot.project.live_url}` : null,
      snapshot.project.github_repo ? `REPO: github.com/${snapshot.project.github_repo}` : null,
    ]
      .filter(Boolean)
      .join('   |   ') || 'SOURCE: Discovery intake';
  const wrappedSource = b.wrapText(sourceLine, b.fonts.monoRegular, 8.2, PDF_CONTENT_WIDTH - 32)[0] ?? '';
  b.page.drawText(sanitizeTextForPdf(wrappedSource, b.fonts.monoRegular), {
    x: PDF_MARGIN + 16,
    y: topY - 90,
    size: 8.2,
    font: b.fonts.monoRegular,
    color: PDF_COLORS.slate,
  });

  const metaLine = `SCAN_DATE: ${scanDate}   |   STACK: ${detectedStack.length ? detectedStack.join(', ') : 'General SaaS'}`;
  const wrappedMeta = b.wrapText(metaLine, b.fonts.monoRegular, 8, PDF_CONTENT_WIDTH - 32)[0] ?? '';
  b.page.drawText(sanitizeTextForPdf(wrappedMeta, b.fonts.monoRegular), {
    x: PDF_MARGIN + 16,
    y: topY - 108,
    size: 8,
    font: b.fonts.monoRegular,
    color: PDF_COLORS.taupe,
  });

  b.y -= bannerHeight + 14;

  // Executive KPI Strip (linear Box 1 -> Box 2 -> Box 3 order)
  const overallScore = audit?.overall_score ?? null;
  const sc = overallScore !== null ? scoreColors(overallScore) : { fg: PDF_COLORS.slate, tint: PDF_COLORS.stone };
  b.drawMetricBoxesRow([
    {
      label: 'OVERALL SCORE',
      value: overallScore !== null ? `${overallScore} / 100` : 'Pending',
      accentColor: sc.fg,
      fillColor: sc.tint,
    },
    {
      label: 'VERDICT',
      value: audit?.verdict_label ?? (snapshot.project.scan_status === 'ready' ? 'Audit Complete' : 'In Progress'),
      accentColor: sc.fg,
      fillColor: PDF_COLORS.white,
    },
    {
      label: 'UNLOCKED BLOCKS',
      value: `${unlockedCount} / 12`,
      accentColor: PDF_COLORS.cobalt,
      fillColor: PDF_COLORS.cobaltTint,
    },
  ]);

  // Block 02 Pillar Scorecard Table with Visual Progress Bars
  if (audit) {
    b.drawSubHeading('100-Point Pillar Scorecard', PDF_COLORS.espresso);
    const pillarEntries = Object.entries(audit.pillar_scores) as Array<
      [keyof typeof PILLAR_WEIGHTS, { score: number; confidence: string }]
    >;
    const rowH = 20;
    const headerH = 20;
    const totalH = headerH + pillarEntries.length * rowH;
    b.ensureSpace(totalH + 10);

    const hTop = b.y;
    b.page.drawRectangle({
      x: PDF_MARGIN,
      y: hTop - headerH,
      width: PDF_CONTENT_WIDTH,
      height: headerH,
      color: PDF_COLORS.stone,
      borderColor: PDF_COLORS.border,
      borderWidth: 0.75,
    });
    b.page.drawText('PILLAR', { x: PDF_MARGIN + 8, y: hTop - 13, size: 7.8, font: b.fonts.sansSemiBold, color: PDF_COLORS.espresso });
    b.page.drawText('PROGRESS', { x: PDF_MARGIN + 220, y: hTop - 13, size: 7.8, font: b.fonts.sansSemiBold, color: PDF_COLORS.espresso });
    b.page.drawText('SCORE', { x: PDF_MARGIN + 400, y: hTop - 13, size: 7.8, font: b.fonts.sansSemiBold, color: PDF_COLORS.espresso });
    b.page.drawText('CONFIDENCE', { x: PDF_MARGIN + 448, y: hTop - 13, size: 7.8, font: b.fonts.sansSemiBold, color: PDF_COLORS.espresso });
    b.y -= headerH;

    pillarEntries.forEach(([pillarKey, val], idx) => {
      const max = PILLAR_WEIGHTS[pillarKey];
      const pct = max > 0 ? Math.max(0, Math.min(1, val.score / max)) : 0;
      const tone = scoreColors(pct * 100);
      const rTop = b.y;
      b.page.drawRectangle({
        x: PDF_MARGIN,
        y: rTop - rowH,
        width: PDF_CONTENT_WIDTH,
        height: rowH,
        color: idx % 2 === 0 ? PDF_COLORS.white : PDF_COLORS.ivory,
        borderColor: PDF_COLORS.border,
        borderWidth: 0.5,
      });

      const name = pillarKey.replaceAll('_', ' ').replace(/^\w/, (c) => c.toUpperCase());
      b.page.drawText(sanitizeTextForPdf(name, b.fonts.sansSemiBold), {
        x: PDF_MARGIN + 8,
        y: rTop - 13,
        size: 8.5,
        font: b.fonts.sansSemiBold,
        color: PDF_COLORS.espresso,
      });

      const barW = 155;
      const barH = 6;
      b.page.drawRectangle({
        x: PDF_MARGIN + 220,
        y: rTop - 13,
        width: barW,
        height: barH,
        color: PDF_COLORS.stone,
      });
      if (pct > 0) {
        b.page.drawRectangle({
          x: PDF_MARGIN + 220,
          y: rTop - 13,
          width: barW * pct,
          height: barH,
          color: tone.fg,
        });
      }

      b.page.drawText(`${val.score}/${max}`, {
        x: PDF_MARGIN + 400,
        y: rTop - 13,
        size: 8.5,
        font: b.fonts.monoMedium,
        color: tone.fg,
      });
      b.page.drawText(sanitizeTextForPdf(val.confidence, b.fonts.monoRegular), {
        x: PDF_MARGIN + 448,
        y: rTop - 13,
        size: 8,
        font: b.fonts.monoRegular,
        color: PDF_COLORS.slate,
      });
      b.y -= rowH;
    });
    b.y -= 10;
  }

  // Founder Intake Context Card
  if (intake) {
    const budgetLabel =
      intake.monthly_marketing_budget_usd === 0
        ? '$0 Bootstrap'
        : `$${intake.monthly_marketing_budget_usd}/mo`;
    b.drawCalloutCard({
      monoPrefix: '[FOUNDER_DISCOVERY_INTAKE]',
      title: 'Founder Context & Constraints',
      accentColor: PDF_COLORS.cobalt,
      fillColor: PDF_COLORS.ivory,
      lines: [
        `PITCH: ${intake.platform_elevator_pitch}`,
        `TARGET_USERS: ${intake.target_users}`,
        `CORE_PAIN: ${intake.core_problem_solved}`,
        `MODEL_STAGE: ${intake.business_model} | ${intake.current_stage} | BUDGET: ${budgetLabel}`,
        ...(intake.pricing_summary ? [`PRICING: ${intake.pricing_summary}`] : []),
        `BOTTLENECK: ${intake.biggest_bottleneck}`,
        ...(intake.known_competitors.length ? [`KNOWN_COMPETITORS: ${intake.known_competitors.join(', ')}`] : []),
      ],
    });
  }

  return { scanDate, detectedStack };
}

function drawRecommendations(
  b: PdfDocumentBuilder,
  title: string,
  items: Array<{ title: string; reason: string; action: string; source_refs: string[] }>,
  accentColor = PDF_COLORS.cobalt,
) {
  if (!items.length) return;
  b.drawSubHeading(title, accentColor);
  for (const item of items) {
    b.drawCalloutCard({
      title: item.title,
      accentColor,
      lines: [
        `REASON: ${item.reason}`,
        `FIX_ACTION: ${item.action}`,
        `SOURCE_REF: ${item.source_refs.join(', ')}`,
      ],
    });
  }
}

function renderBlockContent(b: PdfDocumentBuilder, key: BlockKey, payload: unknown, snapshot: ReportSnapshot) {
  switch (key) {
    case 'block_01_xray': {
      const data = parseBlock('block_01_xray', payload);
      if (!data) return;
      b.drawParagraph(`SUMMARY: ${data.product_summary}`);
      b.drawParagraph(`PRICE_POINT: ${data.price_point}`, { font: b.fonts.monoRegular, size: 8.5, color: PDF_COLORS.slate });
      if (data.features.length) {
        b.drawSubHeading('Extracted Feature Matrix', PDF_COLORS.cobalt);
        b.drawTable(
          ['Feature', 'SOURCE_REF', 'Buyer Value'],
          data.features.map((f) => [`${f.feature_name} (${f.category}, ${f.confidence}%)`, f.source_ref, f.buyer_outcome]),
          [0.32, 0.28, 0.4],
          PDF_COLORS.cobalt,
        );
      }
      b.drawSubHeading('Target Micro-ICPs', PDF_COLORS.cobalt);
      for (const icp of data.micro_icps) {
        b.drawCalloutCard({
          title: `${icp.job_title} (${icp.budget_band_usd_month})`,
          accentColor: PDF_COLORS.cobalt,
          lines: [
            `DAILY_PAIN: ${icp.daily_pain_trigger}`,
            `CHANNELS: ${icp.where_they_hang_out.join(', ')}`,
            `SEARCH_PHRASE: ${icp.search_phrase}`,
          ],
        });
      }
      if (data.radar_keywords.length) {
        b.drawParagraph(`RADAR_KEYWORDS: ${data.radar_keywords.join(', ')}`, {
          font: b.fonts.monoRegular,
          size: 8.5,
          color: PDF_COLORS.slate,
        });
      }
      break;
    }

    case 'block_02_audit_100': {
      const data = parseBlock('block_02_audit_100', payload);
      if (!data) return;
      b.drawSubHeading('Pillar Breakdown & Concrete Fixes', PDF_COLORS.cobalt);
      b.drawTable(
        ['Pillar', 'Score', 'Evidence', 'FIX_ACTION'],
        Object.entries(data.pillar_scores).map(([k, v]) => [
          k.replaceAll('_', ' '),
          `${v.score}/${PILLAR_WEIGHTS[k as keyof typeof PILLAR_WEIGHTS]}`,
          v.evidence,
          v.fix,
        ]),
        [0.18, 0.1, 0.36, 0.36],
        PDF_COLORS.cobalt,
      );
      b.drawSubHeading('WHY THIS SAAS FAILS — Root Causes', PDF_COLORS.coralText);
      for (const rc of data.root_causes) {
        b.drawCalloutCard({
          monoPrefix: 'SEVERITY: HIGH',
          title: rc.title,
          accentColor: PDF_COLORS.coral,
          fillColor: PDF_COLORS.coralTint,
          lines: [
            `EVIDENCE: ${rc.source_refs.join(', ')}`,
            `CONSEQUENCE: ${rc.reason}`,
            `FIX_ACTION: ${rc.action}`,
          ],
        });
      }
      break;
    }

    case 'block_03_feature_triage': {
      const data = parseBlock('block_03_feature_triage', payload);
      if (!data) return;
      drawRecommendations(b, '+ REQUIRED TO WIN', data.required_to_win, PDF_COLORS.teal);
      drawRecommendations(b, 'KEEP & POLISH', data.keep_and_polish, PDF_COLORS.cobalt);
      b.drawSubHeading('- WASTE TO BUILD NOW', PDF_COLORS.coralText);
      for (const item of data.waste_to_implement_now) {
        b.drawCalloutCard({
          monoPrefix: `HOURS_SAVED: ${item.estimated_hours_saved}h`,
          title: item.title,
          accentColor: PDF_COLORS.coral,
          fillColor: PDF_COLORS.coralTint,
          lines: [
            `REASON: ${item.reason}`,
            `FIX_ACTION: ${item.action}`,
            `SOURCE_REF: ${item.source_refs.join(', ')}`,
          ],
        });
      }
      break;
    }

    case 'block_04_gaps_diff': {
      const data = parseBlock('block_04_gaps_diff', payload);
      if (!data) return;
      b.drawParagraph(`CLARITY_DELTA: ${data.clarity_before}/100 [->] ${data.clarity_after}/100`, {
        font: b.fonts.monoMedium,
        size: 9,
        color: PDF_COLORS.teal,
      });
      b.drawCalloutCard({
        monoPrefix: 'DIFF_BEFORE',
        accentColor: PDF_COLORS.coral,
        fillColor: PDF_COLORS.coralTint,
        lines: [
          `HERO: ${data.original_hero}`,
          ...(data.original_subheadline ? [`SUBHEADLINE: ${data.original_subheadline}`] : []),
        ],
      });
      b.drawCalloutCard({
        monoPrefix: 'DIFF_AFTER',
        accentColor: PDF_COLORS.teal,
        fillColor: PDF_COLORS.tealTint,
        lines: [
          `HERO: ${data.rewritten_hero}`,
          `SUBHEADLINE: ${data.rewritten_subheadline}`,
          ...data.rewritten_bullets.map((bullet, idx) => `BULLET_${idx + 1}: ${bullet}`),
        ],
      });
      if (data.jargon_flags.length) {
        b.drawSubHeading('Jargon Replacement Table', PDF_COLORS.coralText);
        b.drawTable(
          ['Banned Term', 'Why It Fails', 'Replacement'],
          data.jargon_flags.map((j) => [j.term, j.why_it_fails, j.replacement]),
          [0.2, 0.45, 0.35],
          PDF_COLORS.coral,
        );
      }
      drawRecommendations(b, 'Platform Gaps vs. Market', data.platform_gaps_vs_market, PDF_COLORS.cobalt);
      b.drawSubHeading('Ready-to-Paste Hero JSX', PDF_COLORS.teal);
      b.drawCodeBlock(
        'tsx',
        [
          '<section>',
          `  <h1>${data.rewritten_hero}</h1>`,
          `  <p>${data.rewritten_subheadline}</p>`,
          '  <ul>',
          ...data.rewritten_bullets.map((line) => `    <li>${line}</li>`),
          '  </ul>',
          '</section>',
        ].join('\n'),
      );
      break;
    }

    case 'block_05_strategy': {
      const data = parseBlock('block_05_strategy', payload);
      if (!data) return;
      b.drawCalloutCard({
        monoPrefix: 'POSITIONING_STATEMENT',
        accentColor: PDF_COLORS.cobalt,
        fillColor: PDF_COLORS.cobaltTint,
        lines: [data.positioning_statement],
      });
      drawRecommendations(b, 'Weekly Marketing Strategy', data.marketing_strategy, PDF_COLORS.cobalt);
      drawRecommendations(b, 'Product Upgrades', data.product_upgrades, PDF_COLORS.teal);
      b.drawCalloutCard({
        title: 'Pricing Ladder, Guarantee & Side-Car Lead Magnet',
        accentColor: PDF_COLORS.teal,
        lines: [
          `PRICING_LADDER: ${data.pricing_and_offer.pricing_ladder}`,
          `RISK_REVERSAL: ${data.pricing_and_offer.risk_reversal}`,
          `FREE_LEAD_MAGNET: ${data.pricing_and_offer.lead_magnet}`,
          `FEEDBACK_LOOP: ${data.market_feedback_loop}`,
        ],
      });
      break;
    }

    case 'block_06_growth_retention': {
      const data = parseBlock('block_06_growth_retention', payload);
      if (!data) return;
      b.drawSubHeading('0 -> 10 -> 100 Acquisition Roadmap', PDF_COLORS.teal);
      b.drawTable(
        ['Milestone', 'Channel', 'Exact Action', 'Success Measure'],
        data.acquisition.map((a) => [a.milestone, a.channel, a.exact_action, a.success_measure]),
        [0.14, 0.18, 0.4, 0.28],
        PDF_COLORS.teal,
      );
      drawRecommendations(b, 'Sales Conversion Levers', data.sales_multipliers, PDF_COLORS.cobalt);
      b.drawCalloutCard({
        title: 'Day-1 / Day-7 / Day-30 Retention Blueprint',
        accentColor: PDF_COLORS.teal,
        fillColor: PDF_COLORS.tealTint,
        lines: [
          `DAY_1: ${data.retention.day_1}`,
          `DAY_7: ${data.retention.day_7}`,
          `DAY_30: ${data.retention.day_30}`,
          `CHURN_TRIGGERS: ${data.retention.churn_recovery_triggers.join(' | ')}`,
        ],
      });
      break;
    }

    case 'block_07_ads_cold_dm': {
      const data = parseBlock('block_07_ads_cold_dm', payload);
      if (!data) return;
      drawRecommendations(b, 'Free Organic Plays', data.free_organic_plays, PDF_COLORS.teal);
      b.drawSubHeading('Paid Ads Playbook & Stop-Loss Rules', PDF_COLORS.marigoldText);
      b.drawTable(
        ['Network', 'Cap', 'Prerequisite', 'Headline', 'Stop-Loss Rule'],
        data.paid_ads.map((ad) => [ad.network, `$${ad.budget_cap_usd}`, ad.prerequisite, ad.headline, ad.stop_loss_rule]),
        [0.16, 0.08, 0.26, 0.24, 0.26],
        PDF_COLORS.marigold,
      );
      b.drawSubHeading('Cold DM Rules & Templates', PDF_COLORS.cobalt);
      for (const rule of data.cold_dm_rules) b.drawParagraph(`* ${rule}`, { size: 9 });
      for (const script of data.scripts) {
        b.drawParagraph(`PLATFORM: ${script.platform} | SCENARIO: ${script.scenario}`, {
          font: b.fonts.sansSemiBold,
          size: 9,
        });
        b.drawCodeBlock(
          'text',
          [...script.opening_lines, '', `DAY_4_FOLLOW_UP: ${script.follow_up_day_4}`].join('\n'),
        );
      }
      break;
    }

    case 'block_08_sample_posts': {
      const data = parseBlock('block_08_sample_posts', payload);
      if (!data) return;
      b.drawSubHeading('X Thread', PDF_COLORS.cobalt);
      b.drawCodeBlock('text', [data.x.hook, '', ...data.x.posts.map((p, i) => `${i + 1}/ ${p}`)].join('\n'));
      b.drawSubHeading('Threads Post', PDF_COLORS.cobalt);
      b.drawCodeBlock('text', data.threads);
      b.drawSubHeading(`Reddit (${data.reddit.subreddits.join(', ')})`, PDF_COLORS.cobalt);
      b.drawCodeBlock(
        'text',
        `TITLE: ${data.reddit.title}\n\n${data.reddit.body}\n\nMOD_SAFETY: ${data.reddit.mod_safety_note}`,
      );
      b.drawSubHeading('Hacker News (Show HN)', PDF_COLORS.cobalt);
      b.drawCodeBlock('text', `TITLE: ${data.hacker_news.title}\n\nFIRST_COMMENT:\n${data.hacker_news.first_comment}`);
      b.drawSubHeading('Product Hunt Launch Kit', PDF_COLORS.cobalt);
      b.drawCodeBlock(
        'text',
        `TAGLINE: ${data.product_hunt.tagline}\nDESCRIPTION: ${data.product_hunt.description}\nGALLERY_SLIDES: ${data.product_hunt.gallery_titles.join(' | ')}\n\nMAKER_COMMENT:\n${data.product_hunt.maker_comment}`,
      );
      break;
    }

    case 'block_09_radar_communities': {
      const data = parseBlock('block_09_radar_communities', payload);
      if (!data) return;
      b.drawSubHeading('Recommended Niche Communities', PDF_COLORS.marigoldText);
      b.drawTable(
        ['Community', 'Platform', 'Why Buyers Are There', 'Rules to Check'],
        data.recommended_communities.map((c) => [c.name, c.platform, c.why_buyers_are_there, c.rules_to_check]),
        [0.2, 0.14, 0.36, 0.3],
        PDF_COLORS.marigold,
      );
      if (snapshot.radar.length) {
        b.drawSubHeading('Unlocked Live Buyer Threads', PDF_COLORS.teal);
        for (const lead of snapshot.radar) {
          b.drawCalloutCard({
            monoPrefix: `PLATFORM: ${lead.platform.toUpperCase()} | INTENT_SCORE: ${lead.score}/100`,
            title: lead.title ?? 'Qualified buyer thread',
            accentColor: PDF_COLORS.marigold,
            fillColor: PDF_COLORS.marigoldTint,
            lines: [
              ...(lead.externalUrl ? [`URL: ${lead.externalUrl}`] : []),
              ...(lead.snippet ? [`BUYER_TEXT: ${lead.snippet}`] : []),
              ...(lead.matchedPain ? [`MATCHED_PAIN: ${lead.matchedPain}`] : []),
              'COMMUNITY_RULE_WARNING: Verify subreddit/forum rules before posting.',
            ],
          });
          if (lead.publicReply) {
            b.drawCodeBlock('text', `PEER_REPLY:\n${lead.publicReply}`);
          }
          if (lead.dm) {
            b.drawCodeBlock('text', `COLD_DM:\n${lead.dm}`);
          }
        }
      }
      if (!snapshot.paid && (snapshot.teasers.length > 0 || snapshot.hiddenCount > 0)) {
        b.drawSubHeading(`Locked Radar Teasers (${snapshot.teasers.length + snapshot.hiddenCount} additional leads)`, PDF_COLORS.taupe);
        if (snapshot.teasers.length) {
          b.drawTable(
            ['Platform', 'Community', 'Intent Score', 'Status'],
            snapshot.teasers.map((t) => [t.platform.toUpperCase(), t.community_name ?? 'Public', `${t.pain_intent_score}/100`, 'LOCKED']),
            [0.2, 0.35, 0.25, 0.2],
            PDF_COLORS.taupe,
          );
        }
      }
      break;
    }

    case 'block_10_tools_stack': {
      const data = parseBlock('block_10_tools_stack', payload);
      if (!data) return;
      b.drawParagraph(
        `CATALOG_COUNT: ${data.catalog_count} tools | BUDGET_MODE: ${data.budgetMode ?? 'within_budget'} | MATCHING: ${data.matching_method}`,
        { font: b.fonts.monoMedium, size: 8.5, color: PDF_COLORS.teal },
      );
      const saasList = data.saasImprovementTools?.length ? data.saasImprovementTools : data.matches;
      if (saasList.length) {
        b.drawSubHeading('SaaS Building & Missing Gaps', PDF_COLORS.teal);
        b.drawTable(
          ['Tool', 'Pricing', 'Priority / Status', 'Why For This SaaS', 'URL'],
          saasList.map((t) => [
            t.name,
            t.pricing_model,
            t.priority === 'essential_now' ? 'MISSING_IN_REPO / essential_now' : t.priority,
            t.why_for_this_saas,
            t.website_url,
          ]),
          [0.16, 0.12, 0.22, 0.28, 0.22],
          PDF_COLORS.teal,
        );
      }
      if (data.creativePlatforms) {
        const shelves: Array<[string, string]> = [
          ['ads_making', 'Ads Making'],
          ['writing_platforms', 'Writing Platforms'],
          ['image_generation', 'Image Generation'],
          ['video_generation', 'Video Generation'],
        ];
        for (const [shelfKey, shelfLabel] of shelves) {
          const items = data.creativePlatforms[shelfKey as keyof typeof data.creativePlatforms];
          if (!items?.length) continue;
          b.drawSubHeading(shelfLabel, PDF_COLORS.cobalt);
          b.drawTable(
            ['Tool', 'Pricing', 'Free Tier', 'Why For This SaaS', 'URL'],
            items.map((t) => [t.name, t.pricing_model, t.free_tier_summary ?? '-', t.why_for_this_saas, t.website_url]),
            [0.16, 0.11, 0.2, 0.31, 0.22],
            PDF_COLORS.cobalt,
          );
        }
      }
      break;
    }

    case 'block_11_ai_playbook': {
      const data = parseBlock('block_11_ai_playbook', payload);
      if (!data) return;
      drawRecommendations(b, 'Stack-Specific AI Coding Workflow', data.coding_workflow, PDF_COLORS.cobalt);
      drawRecommendations(b, 'Security & Quality Traps', data.security_and_quality_checks, PDF_COLORS.coral);
      b.drawSubHeading('Copy-Pasteable AI Coding Guardrails (.cursorrules)', PDF_COLORS.cobalt);
      b.drawCodeBlock(
        'markdown',
        [
          '# Project AI Guardrails',
          ...data.coding_workflow.map((c) => `- ${c.title}: ${c.action}`),
          ...data.security_and_quality_checks.map((s) => `- SECURITY [${s.title}]: ${s.action}`),
        ].join('\n'),
      );
      b.drawSubHeading('Marketing Without Slop (Wrong vs. Right)', PDF_COLORS.teal);
      b.drawTable(
        ['Task', 'Wrong Way', 'Human Review'],
        data.marketing_without_slop.map((m) => [m.task, m.wrong_way, m.human_review]),
        [0.2, 0.4, 0.4],
        PDF_COLORS.teal,
      );
      break;
    }

    case 'block_12_competitor_matrix': {
      const data = parseBlock('block_12_competitor_matrix', payload);
      if (!data) return;
      b.drawParagraph(`CATEGORY_SUMMARY: ${data.category_summary}`);
      for (const comp of data.competitors) {
        b.drawSubHeading(`${comp.name} (${comp.domain} · ${comp.competitor_type})`, PDF_COLORS.cobalt);
        b.drawCalloutCard({
          monoPrefix: `URL: ${comp.website_url}`,
          title: `Pricing: ${comp.pricing_summary}`,
          accentColor: PDF_COLORS.cobalt,
          lines: [
            ...comp.what_they_do_well.map((w) => `WELL: ${w.strength} -- ${w.how_it_works_very_well}`),
            ...comp.what_they_do_poorly.map((w) => `POOR: ${w.weakness} (${w.complaint_evidence}) [${w.source_ref}]`),
            ...comp.features_they_have_you_dont.map((f) => `GAP [${f.should_you_build_it}]: ${f.feature_name} -- ${f.how_their_feature_works}`),
          ],
        });
        if (comp.side_by_side_rows.length) {
          b.drawTable(
            ['Capability', 'Your SaaS', 'Competitor', 'Winner'],
            comp.side_by_side_rows.map((r) => [r.capability, r.your_platform, r.competitor_platform, r.winner === 'you' ? 'YOU WIN' : r.winner.toUpperCase()]),
            [0.24, 0.31, 0.31, 0.14],
            PDF_COLORS.cobalt,
          );
        }
      }
      if (data.new_differentiated_features_to_add.length) {
        b.drawSubHeading('NEW DIFFERENTIATED FEATURES TO BUILD', PDF_COLORS.cobalt);
        for (const feat of data.new_differentiated_features_to_add) {
          b.drawCalloutCard({
            monoPrefix: `EST_BUILD_DAYS: ${feat.estimated_build_days}`,
            title: feat.feature_title,
            accentColor: PDF_COLORS.cobalt,
            fillColor: PDF_COLORS.cobaltTint,
            lines: [
              `BLUE_OCEAN_WHY: ${feat.why_different_from_all_competitors}`,
              `IMPLEMENTATION_BLUEPRINT: ${feat.exact_implementation_blueprint}`,
              `GROWTH_IMPACT: ${feat.expected_growth_impact}`,
            ],
          });
        }
      }
      break;
    }
  }
}

function drawAiAgentExecutionManifest(b: PdfDocumentBuilder, snapshot: ReportSnapshot) {
  b.newPage();
  b.drawSectionHeader(
    '[AI_AGENT_HANDOFF_SPEC | FORMAT: v1 | PARSE_PRIORITY: HIGH]',
    'AI Coding Agent Execution Manifest',
    PDF_COLORS.cobalt,
  );
  b.drawCalloutCard({
    monoPrefix: 'AGENT_INSTRUCTIONS',
    accentColor: PDF_COLORS.cobalt,
    fillColor: PDF_COLORS.cobaltTint,
    lines: [
      'When implementing fixes from this TractionDiff report, execute P0 trust/security blockers first, then P1 copy/feature fixes, then P2 differentiated features. Only modify files verified in the codebase.',
      ...(!snapshot.paid
        ? ['NOTE: Only free-tier unlocked tasks (Blocks 01, 02, 10) are included in this manifest.']
        : []),
    ],
  });

  const blockByKey = new Map(snapshot.blocks.map((blk) => [blk.key, blk]));
  const unlocked = <K extends BlockKey>(key: K) => {
    const blk = blockByKey.get(key);
    return blk && !blk.locked && blk.payload ? parseBlock(key, blk.payload) : null;
  };

  // P0 Tasks: Unlocked Block 02 + Block 10 essential_now
  const p0Tasks: string[] = [];
  const audit02 = unlocked('block_02_audit_100');
  if (audit02) {
    for (const [pillar, data] of Object.entries(audit02.pillar_scores)) {
      const max = PILLAR_WEIGHTS[pillar as keyof typeof PILLAR_WEIGHTS];
      if (data.score < max * 0.7) {
        p0Tasks.push(`[P0][${pillar}] ${data.fix} (SOURCE_REF: ${data.source_refs.join(', ')})`);
      }
    }
    for (const rc of audit02.root_causes) {
      p0Tasks.push(`[P0][ROOT_CAUSE] ${rc.title}: ${rc.action} (SOURCE_REF: ${rc.source_refs.join(', ')})`);
    }
  }
  const tools10 = unlocked('block_10_tools_stack');
  if (tools10) {
    const essential = (tools10.saasImprovementTools ?? tools10.matches).filter(
      (t) => t.priority === 'essential_now',
    );
    for (const t of essential) {
      p0Tasks.push(`[P0][MISSING_IN_REPO] Integrate ${t.name} (${t.category}): ${t.why_for_this_saas}`);
    }
  }
  b.drawSubHeading('P0 — Trust, Security & Foundation Blockers', PDF_COLORS.coralText);
  if (p0Tasks.length) {
    for (const task of p0Tasks) b.drawParagraph(`- [ ] ${task}`, { size: 9 });
  } else {
    b.drawParagraph('- [x] No unlocked P0 blockers recorded.', { size: 9, color: PDF_COLORS.teal });
  }

  // P1 Tasks: Unlocked Block 04 + Block 03
  const copy04 = unlocked('block_04_gaps_diff');
  const triage03 = unlocked('block_03_feature_triage');
  if (copy04 || triage03) {
    b.drawSubHeading('P1 — Copy Rewrite & Required Features', PDF_COLORS.teal);
    if (copy04) {
      b.drawParagraph(`- [ ] [P1][HERO_COPY] Replace Hero with: "${copy04.rewritten_hero}"`, { size: 9 });
      b.drawParagraph(`- [ ] [P1][SUBHEADLINE] Replace Subheadline with: "${copy04.rewritten_subheadline}"`, { size: 9 });
    }
    if (triage03) {
      for (const req of triage03.required_to_win) {
        b.drawParagraph(`- [ ] [P1][REQUIRED_TO_WIN] ${req.title}: ${req.action}`, { size: 9 });
      }
      if (triage03.waste_to_implement_now.length) {
        b.drawSubHeading('DO NOT BUILD NOW (Scope Guardrail)', PDF_COLORS.coralText);
        for (const waste of triage03.waste_to_implement_now) {
          b.drawParagraph(`- [SKIP] ${waste.title} (HOURS_SAVED: ${waste.estimated_hours_saved}h): ${waste.reason}`, {
            size: 9,
            color: PDF_COLORS.coralText,
          });
        }
      }
    }
  }

  // P2 Tasks: Unlocked Block 12 + Block 11
  const comp12 = unlocked('block_12_competitor_matrix');
  const ai11 = unlocked('block_11_ai_playbook');
  if (comp12 || ai11) {
    b.drawSubHeading('P2 — Differentiated Features & AI Coding Guardrails', PDF_COLORS.cobalt);
    if (comp12) {
      for (const feat of comp12.new_differentiated_features_to_add) {
        b.drawParagraph(
          `- [ ] [P2][EST_BUILD_DAYS: ${feat.estimated_build_days}] ${feat.feature_title}: ${feat.exact_implementation_blueprint}`,
          { size: 9 },
        );
      }
    }
    if (ai11) {
      for (const rule of ai11.coding_workflow) {
        b.drawParagraph(`- [GUARDRAIL] ${rule.title}: ${rule.action}`, { size: 9, color: PDF_COLORS.slate });
      }
    }
  }
}

export async function generateReportPdf(
  snapshot: ReportSnapshot,
  intake?: ExportIntake | null,
): Promise<Uint8Array> {
  const builder = await PdfDocumentBuilder.create();
  const { scanDate, detectedStack } = drawCoverAndSummary(builder, snapshot, intake);

  snapshot.blocks.forEach((block, index) => {
    const blockNum = String(index + 1).padStart(2, '0');
    if (block.locked || block.payload === null) {
      builder.drawLockedBlockCard(blockNum, block.title);
      return;
    }

    const tag = `[BLOCK ${blockNum} | ${block.title.toUpperCase()} | STATUS: UNLOCKED]`;
    builder.drawSectionHeader(tag, `Block ${blockNum}: ${block.title}`, BLOCK_ACCENTS[block.key]);
    renderBlockContent(builder, block.key, block.payload, snapshot);
  });

  drawAiAgentExecutionManifest(builder, snapshot);

  return builder.finalize({
    projectName: snapshot.project.name,
    scanDate,
    detectedStack,
  });
}
