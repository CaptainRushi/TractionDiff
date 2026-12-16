import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { readReport } from '@/lib/blocks/read';
import { IntakeSchema, type Intake } from '@/lib/intake/questions';
import { formatReportAsJson } from '@/lib/export/json';
import { formatReportAsMarkdown } from '@/lib/export/markdown';
import { generateReportPdf } from '@/lib/export/pdf';
import { buildSafeExportFilename } from '@/lib/export/sanitize';
import type { ExportIntake } from '@/lib/export/types';
import { createClient } from '@/lib/supabase/server';

const FormatSchema = z.enum(['pdf', 'md', 'json']);

function toExportIntake(intake: Intake | null): ExportIntake | null {
  if (!intake) return null;
  return {
    platform_elevator_pitch: intake.platform_elevator_pitch,
    target_users: intake.target_users,
    core_problem_solved: intake.core_problem_solved,
    business_model: intake.business_model,
    current_stage: intake.current_stage,
    pricing_summary: intake.pricing_summary,
    known_competitors: intake.known_competitors,
    biggest_bottleneck: intake.biggest_bottleneck,
    channels_tried: intake.channels_tried,
    monthly_marketing_budget_usd: intake.monthly_marketing_budget_usd,
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });

  const id = z.uuid().safeParse((await params).projectId);
  if (!id.success) return Response.json({ error: 'Invalid project' }, { status: 400 });

  const rawFormat = new URL(request.url).searchParams.get('format') ?? 'pdf';
  const format = FormatSchema.safeParse(rawFormat);
  if (!format.success) {
    return Response.json({ error: 'Invalid format. Use pdf, md, or json.' }, { status: 400 });
  }

  const supabase = await createClient();
  let report;
  try {
    report = await readReport(supabase, id.data);
  } catch {
    return Response.json({ error: 'Report unavailable' }, { status: 503 });
  }
  if (!report) return Response.json({ error: 'Project not found' }, { status: 404 });

  const hasContent = report.blocks.some(
    (block) => !block.locked && block.payload !== null && ['ready', 'partial'].includes(block.status),
  );
  if (report.project.scan_status !== 'ready' && !hasContent) {
    return Response.json({ error: 'Scan is not ready for export yet.' }, { status: 409 });
  }

  const { data: intakeRow } = await supabase
    .from('project_intake_answers')
    .select(
      'platform_elevator_pitch,target_users,core_problem_solved,business_model,current_stage,pricing_summary,known_competitors,biggest_bottleneck,channels_tried,monthly_marketing_budget_usd',
    )
    .eq('project_id', id.data)
    .maybeSingle();
  const parsedIntake = IntakeSchema.safeParse(intakeRow ?? undefined);
  const intake = toExportIntake(parsedIntake.success ? parsedIntake.data : null);

  const filename = buildSafeExportFilename(report.project.name, format.data);
  const baseHeaders = {
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'private, no-store',
  };

  if (format.data === 'md') {
    const markdown = formatReportAsMarkdown(report, intake);
    return new Response(markdown, {
      status: 200,
      headers: { ...baseHeaders, 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }

  if (format.data === 'json') {
    const json = formatReportAsJson(report, intake);
    return new Response(json, {
      status: 200,
      headers: { ...baseHeaders, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const pdfBytes = await generateReportPdf(report, intake);
  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: { ...baseHeaders, 'Content-Type': 'application/pdf' },
  });
}
