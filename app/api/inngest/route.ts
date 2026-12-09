import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest/client';
import { scanProject } from '@/lib/inngest/functions/scan-project';

export const { GET, POST, PUT } = serve({ client: inngest, functions: [scanProject] });

export const maxDuration = 300;
