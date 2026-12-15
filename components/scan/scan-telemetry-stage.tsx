import { Check, FileCode2, GitCompareArrows, Layers, ShieldCheck } from 'lucide-react';
import type { z } from 'zod';
import { PipAgentFace } from '@/components/brand/pip-agent-face';
import type { TelemetrySchema } from '@/lib/ai/schemas';
import type { BlockView } from '@/lib/blocks/view';

type Animation = z.infer<typeof TelemetrySchema>['animation_type'];

export function ScanTelemetryStage({ animation, artifact, blocks }: {
  animation: Animation;
  artifact?: string | null;
  blocks: BlockView[];
}) {
  const radar = animation === 'radar_sweep';
  const complete = animation === 'block_unlock' || animation === 'complete';
  const critical = ['shield_pulse', 'competitor_diff', 'diff_morph', 'warning'].includes(animation);
  const tone = radar ? 'bg-warning-tint text-warning-text' : complete ? 'bg-success-tint text-success-text' : critical ? 'bg-danger-tint text-danger-text' : 'bg-info-tint text-info-text';
  const Icon = complete ? Layers : animation === 'competitor_diff' ? GitCompareArrows : critical ? ShieldCheck : FileCode2;
  return (
    <div className="mx-4 mb-4 rounded-[28px] bg-muted p-3 sm:mx-6">
      <div className="relative flex min-h-44 items-center justify-center overflow-hidden rounded-[20px] border border-border bg-card p-5">
        {complete ? (
          <div aria-label="Report block status" className="grid w-full max-w-[360px] grid-cols-6 gap-2">
            {blocks.map((block, index) => <span key={block.key} title={block.title} className={`grid aspect-square place-items-center rounded-xl border font-mono text-[11px] ${block.status === 'ready' || block.status === 'partial' ? 'border-[#B8DDD7] bg-success-tint text-success-text' : 'border-border bg-muted text-ink-muted'}`}>{String(index + 1).padStart(2, '0')}{block.status === 'ready' && <Check aria-hidden="true" className="size-3" />}</span>)}
          </div>
        ) : radar ? (
          <div aria-hidden="true" className="relative grid size-32 place-items-center rounded-full border border-[#F3DFAF] bg-warning-tint">
            <div className="grid size-20 place-items-center rounded-full border border-warning/40"><span className="size-2 rounded-full bg-warning" /></div>
            <div className="absolute inset-0 motion-safe:animate-spin [animation-duration:3s]"><span className="absolute left-1/2 top-0 h-1/2 w-px origin-bottom bg-warning" /></div>
          </div>
        ) : (
          <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
            <div className="flex items-center gap-3">
              <PipAgentFace
                mood={radar ? 'playful' : 'working'}
                color={radar ? 'marigold' : critical ? 'coral' : 'cobalt'}
                size={76}
                interactive
              />
              <span aria-hidden="true" className={`relative grid size-14 place-items-center overflow-hidden rounded-[18px] ${tone}`}><Icon className="size-7" strokeWidth={1.5} /><span className="agent-scan-line absolute inset-x-1 top-1/2 h-px bg-current opacity-60" /></span>
            </div>
            <p className={`max-w-full break-all rounded-full px-4 py-2 text-center font-mono text-[11px] ${tone}`}>{artifact || 'Waiting for source evidence'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
