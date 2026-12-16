export interface ExportIntake {
  platform_elevator_pitch: string;
  target_users: string;
  core_problem_solved: string;
  business_model: string;
  current_stage: string;
  pricing_summary?: string | null;
  known_competitors: string[];
  biggest_bottleneck: string;
  channels_tried: string[];
  monthly_marketing_budget_usd: number;
}
