import { serve } from 'inngest/next';
import { inngest } from '@/lib/inngest/client';
import { refreshRadar } from '@/lib/inngest/functions/refresh-radar';
import { fullPlatformScan } from '@/lib/inngest/functions/full-platform-scan';
import { intakeFollowUp } from '@/lib/inngest/functions/intake-follow-up';
import { regenerateBlock } from '@/lib/inngest/functions/regenerate-block';
import { sendPaymentReceipt } from '@/lib/inngest/functions/send-payment-receipt';

export const { GET, POST, PUT } = serve({ client: inngest, functions: [fullPlatformScan, refreshRadar, regenerateBlock, intakeFollowUp, sendPaymentReceipt] });

export const maxDuration = 300;
