import { Inngest } from 'inngest';
import { LIMITS } from '@/lib/config/limits';

export const inngest = new Inngest({
  id: 'tractiondiff',
  name: 'TractionDiff',
  checkpointing: { maxRuntime: `${LIMITS.MAX_SCAN_SECONDS}s` },
});
