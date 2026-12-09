import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { JargonFlagSchema, MicroICPSchema } from '@/lib/ai/schemas';
import { createClient } from '@/lib/supabase/server';
import { CopyDiff } from './_components/copy-diff';
import { FeatureInventory } from './_components/feature-inventory';
import { Guardrails } from './_components/guardrails';
import { ScanProgress } from './_components/scan-progress';

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // RLS scopes this to the signed-in user.
  const { data: project } = await supabase
    .from('projects')
    .select(
      'id, name, live_url, github_repo, scan_status, scan_step, scan_error, scan_started_at, scan_completed_at, clarity_score, product_summary, micro_icps',
    )
    .eq('id', projectId)
    .single();
  if (!project) notFound();

  if (project.scan_status !== 'ready') {
    return (
      <ScanProgress
        project={{
          id: project.id,
          name: project.name,
          scanStatus: project.scan_status,
          scanStep: project.scan_step,
          scanError: project.scan_error,
          startedAt: project.scan_started_at,
        }}
      />
    );
  }

  const [{ data: features }, { data: audits }, { data: guardrails }] = await Promise.all([
    supabase
      .from('project_features')
      .select('*')
      .eq('project_id', projectId)
      .order('confidence', { ascending: false }),
    supabase
      .from('copy_audits')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase.from('channel_guardrails').select('*').eq('project_id', projectId).maybeSingle(),
  ]);

  const icps = MicroICPSchema.array().safeParse(project.micro_icps);
  const audit = audits?.[0] ?? null;
  const flags = audit ? JargonFlagSchema.array().safeParse(audit.jargon_flags) : null;
  const source = project.live_url ?? project.github_repo ?? 'No source recorded';

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {project.name}
            </h1>
            <Badge>Ready</Badge>
          </div>
          <p className="break-all text-sm text-zinc-500">
            {source}
            {project.scan_completed_at
              ? ` · scanned ${new Date(project.scan_completed_at).toLocaleString()}`
              : ''}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Clarity</p>
          <p className="font-mono text-3xl font-semibold">
            {project.clarity_score ?? '—'}
            <span className="text-sm font-normal text-zinc-500">/100</span>
          </p>
        </div>
      </header>

      <Tabs defaultValue="product">
        <TabsList>
          <TabsTrigger value="product">Product</TabsTrigger>
          <TabsTrigger value="copy">Copy</TabsTrigger>
          <TabsTrigger value="channels">Channels</TabsTrigger>
        </TabsList>

        <TabsContent value="product" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">What it does</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {project.product_summary ?? 'No product summary stored.'}
              </p>
            </CardContent>
          </Card>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
              Micro-ICPs
            </h2>
            {icps.success && icps.data.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-3">
                {icps.data.map((icp) => (
                  <Card key={icp.job_title}>
                    <CardHeader>
                      <CardTitle className="text-base">{icp.job_title}</CardTitle>
                      <CardDescription>{icp.daily_pain_trigger}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-zinc-500">
                      <p className="font-mono">budget: {icp.budget_band_usd_month}</p>
                      <p className="font-mono break-all">search: {icp.search_phrase}</p>
                      <p>hangs out: {icp.where_they_hang_out.join(', ') || '—'}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">No Micro-ICPs stored.</p>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
              Feature inventory
            </h2>
            <FeatureInventory features={features ?? []} />
          </section>
        </TabsContent>

        <TabsContent value="copy">
          {audit ? (
            <CopyDiff audit={audit} flags={flags?.success ? flags.data : []} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">No copy audit</CardTitle>
                <CardDescription>
                  This scan finished without a copy rewrite. Try a new scan.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="channels">
          <Guardrails guardrails={guardrails ?? null} />
        </TabsContent>
      </Tabs>

      <Button asChild variant="ghost" size="sm">
        <Link href="/app">Back to projects</Link>
      </Button>
    </div>
  );
}
