import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AdaptiveQuestionsSchema } from '@/lib/ai/schemas';
import type { Database } from '@/lib/supabase/types';

const BusinessModel = z.enum(['b2b_saas', 'b2c_app', 'devtool', 'marketplace', 'ai_agent', 'micro_saas']);
const Stage = z.enum(['pre_launch', 'launched_zero_users', 'launched_low_users', 'early_revenue', 'scaling']);
const answer = (max: number) => z.string().trim().min(1).max(max);

export const IntakeSchema = z.object({
  platform_elevator_pitch: answer(1200), target_users: answer(600), core_problem_solved: answer(1200),
  business_model: BusinessModel, current_stage: Stage, pricing_summary: answer(400).nullish(),
  known_competitors: z.array(answer(120)).max(8).default([]), biggest_bottleneck: answer(1200),
  channels_tried: z.array(answer(100)).max(12).default([]),
  monthly_marketing_budget_usd: z.number().int().min(0).max(1_000_000).default(0),
  adaptive_qa: z.array(AdaptiveQuestionsSchema.shape.questions.unwrap().extend({ answer: answer(800) })).max(3).default([]),
});

export type Intake = z.infer<typeof IntakeSchema>;

export const COMMON_SAAS_QUESTIONS = [
  { id: 'platform_elevator_pitch', label: 'What does your product do?', type: 'textarea', required: true },
  { id: 'target_users', label: 'Who uses it?', type: 'text', required: true },
  { id: 'core_problem_solved', label: 'What problem makes those buyers look for a tool?', type: 'textarea', required: true },
  { id: 'business_model', label: 'What type of product is it?', type: 'select', options: BusinessModel.options, required: true },
  { id: 'current_stage', label: 'How far along is it?', type: 'select', options: Stage.options, required: true },
  { id: 'pricing_summary', label: 'How do you charge?', type: 'text', required: false },
  { id: 'known_competitors', label: 'Which alternatives do buyers consider?', type: 'multi_chips', required: false },
  { id: 'biggest_bottleneck', label: 'What is holding back growth?', type: 'textarea', required: true },
  { id: 'channels_tried', label: 'Which channels have you tried?', type: 'multi_chips', required: false },
  { id: 'monthly_marketing_budget_usd', label: 'What is your monthly marketing budget in USD?', type: 'number', required: false },
] as const satisfies readonly { id: keyof Intake; label: string; type: string; required: boolean; options?: readonly string[] }[];

export async function saveIntake(supabase: SupabaseClient<Database>, projectId: string, userId: string, intake: Intake) {
  return supabase.from('project_intake_answers').upsert({
    ...intake, project_id: projectId, user_id: userId, updated_at: new Date().toISOString(),
  }).select().single();
}
