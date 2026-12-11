import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest/client';
import { refreshRadar } from '@/lib/inngest/functions/refresh-radar';
import { fullPlatformScan } from '@/lib/inngest/functions/full-platform-scan';
import { regenerateBlock } from '@/lib/inngest/functions/regenerate-block';

export const { GET, POST, PUT } = serve({ client: inngest, functions: [fullPlatformScan, refreshRadar, regenerateBlock] });

export const maxDuration = 300;
