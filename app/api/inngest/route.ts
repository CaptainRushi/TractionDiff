import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest/client';
import { refreshRadar } from '@/lib/inngest/functions/refresh-radar';
import { scanProject } from '@/lib/inngest/functions/scan-project';

export const { GET, POST, PUT } = serve({ client: inngest, functions: [scanProject, refreshRadar] });

export const maxDuration = 300;
