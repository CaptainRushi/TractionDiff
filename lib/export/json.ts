import type { ReportSnapshot } from '@/lib/blocks/view';
import { extractOverallScore } from './markdown';
import type { ExportIntake } from './types';

export function formatReportAsJson(
  snapshot: ReportSnapshot,
  intake?: ExportIntake | null,
): string {
  const overallScore = extractOverallScore(snapshot);
  const payload = {
    exportedAt: new Date().toISOString(),
    project: {
      id: snapshot.project.id,
      name: snapshot.project.name,
      liveUrl: snapshot.project.live_url,
      githubRepo: snapshot.project.github_repo,
      scanStatus: snapshot.project.scan_status,
      scanCompletedAt: snapshot.project.scan_completed_at,
      overallScore,
      planTier: snapshot.paid ? 'validation_pass' : 'free',
      scanWarnings: snapshot.project.scan_warnings,
    },
    intake: intake ?? null,
    blocks: snapshot.blocks.map((block, index) => ({
      order: index + 1,
      key: block.key,
      title: block.title,
      premium: block.premium,
      locked: block.locked,
      status: block.status,
      updatedAt: block.updated_at,
      payload: block.locked ? null : block.payload,
    })),
    radar: {
      unlocked: snapshot.radar,
      teasers: snapshot.paid ? [] : snapshot.teasers,
      hiddenCount: snapshot.paid ? 0 : snapshot.hiddenCount,
    },
  };

  return `${JSON.stringify(payload, null, 2)}\n`;
}
