// TEMPORARY hand-written, generated-style types.
// Replace with `npx supabase gen types typescript --project-id <REF> > lib/supabase/types.ts`
// after the migrations are applied. Agents must not hand-edit after that point.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type TableDef<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      project_intake_answers: TableDef<{
        project_id: string; user_id: string; platform_elevator_pitch: string;
        target_users: string; core_problem_solved: string; business_model: string;
        current_stage: string; pricing_summary: string | null; known_competitors: string[];
        biggest_bottleneck: string; channels_tried: string[]; monthly_marketing_budget_usd: number;
        adaptive_qa: Json; adaptive_questions: Json; adaptive_questions_revision: string | null; completed_at: string; updated_at: string;
      }, 'project_id' | 'user_id' | 'platform_elevator_pitch' | 'target_users' | 'core_problem_solved' | 'business_model' | 'current_stage' | 'biggest_bottleneck'>;
      project_competitors: TableDef<{
        id: string; project_id: string; domain: string; name: string; website_url: string;
        competitor_type: string; category_fit: string; pricing_summary: string;
        doing_well: Json; doing_poorly: Json; features_they_have_you_lack: Json;
        side_by_side_matrix: Json; evidence_urls: string[];
      }, 'project_id' | 'domain' | 'name' | 'website_url' | 'competitor_type' | 'category_fit' | 'pricing_summary' | 'doing_well' | 'doing_poorly' | 'features_they_have_you_lack' | 'side_by_side_matrix' | 'evidence_urls'>;
      project_tool_matches: TableDef<{
        project_id: string; tool_slug: string; priority: string; why_for_this_saas: string;
      }, 'project_id' | 'tool_slug' | 'priority' | 'why_for_this_saas'>;
      block_regeneration_requests: TableDef<{
        id: string; project_id: string; user_id: string; block_key: string; created_at: string;
      }, 'project_id' | 'user_id' | 'block_key'>;
      project_scan_requests: TableDef<{
        id: string; user_id: string; created_at: string;
      }, 'user_id'>;
      project_blocks: TableDef<{
        project_id: string; block_key: string;
        status: 'pending' | 'running' | 'ready' | 'partial' | 'failed';
        model_used: string | null; generation_ms: number | null; updated_at: string;
      }, 'project_id' | 'block_key' | 'status'>;
      project_block_payloads: TableDef<{
        project_id: string; block_key: string; payload: Json;
      }, 'project_id' | 'block_key' | 'payload'>;
      project_scan_context: TableDef<{
        project_id: string; evidence: Json;
      }, 'project_id' | 'evidence'>;
      scan_telemetry: TableDef<{
        id: number; project_id: string; phase_code: string; animation_type: string;
        message: string; active_artifact: string | null; progress_pct: number;
        unlocked_block_key: string | null; created_at: string; agent_name: string | null; tool_name: string | null;
      }, 'project_id' | 'phase_code' | 'animation_type' | 'message' | 'progress_pct'>;
      agent_runs: TableDef<{
        id: string; project_id: string; agent_name: string; model_id: string;
        status: 'running' | 'completed' | 'partial' | 'failed';
        tool_calls_count: number; tool_trace: Json; input_tokens: number | null; output_tokens: number | null;
        estimated_cost_usd: number | null; blocks_produced: string[]; error_message: string | null;
        started_at: string; completed_at: string | null;
      }, 'project_id' | 'agent_name' | 'model_id' | 'status'>;
      tools_catalog: TableDef<{
        slug: string; name: string; domain: string; icon_slug: string; category: string;
        pricing_model: string; short_pitch: string; website_url: string;
        compatible_stacks: string[]; solves_gaps: string[]; verified_at: string | null;
        icon_color_hex: string | null; free_tier_summary: string | null; starting_price_usd: number | null; popularity_rank: number;
        embedding: string | null;
      }, 'slug' | 'name' | 'domain' | 'icon_slug' | 'category' | 'pricing_model' | 'short_pitch' | 'website_url'>;
      projects: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          live_url: string | null;
          github_repo: string | null;
          scan_status: 'pending' | 'scanning' | 'ready' | 'failed';
          scan_step: string | null;
          scan_error: string | null;
          scan_warnings: Json;
          product_summary: string | null;
          price_point: string | null;
          micro_icps: Json;
          radar_keywords: string[];
          clarity_score: number | null;
          overall_score: number | null;
          scan_request_id: string | null;
          detected_stack: string[];
          plan_tier: 'free' | 'validation_pass' | 'radar_pro';
          scan_started_at: string | null;
          scan_completed_at: string | null;
          created_at: string;
          updated_at: string;
        },
        'user_id' | 'name'
      >;
      project_features: TableDef<
        {
          id: string;
          project_id: string;
          feature_name: string;
          category: 'differentiator' | 'table_stakes' | 'missing_gap';
          source_ref: string;
          technical_description: string;
          buyer_outcome: string;
          confidence: number;
          created_at: string;
        },
        'project_id' | 'feature_name' | 'category' | 'source_ref' | 'technical_description' | 'buyer_outcome'
      >;
      copy_audits: TableDef<
        {
          id: string;
          project_id: string;
          source_type: 'landing_page' | 'readme';
          original_hero: string | null;
          original_subheadline: string | null;
          jargon_flags: Json;
          rewritten_hero: string;
          rewritten_subheadline: string;
          rewritten_bullets: Json;
          psychological_angle: string | null;
          clarity_score: number | null;
          score_breakdown: Json;
          created_at: string;
        },
        'project_id' | 'source_type' | 'rewritten_hero' | 'rewritten_subheadline'
      >;
      competitors: TableDef<
        {
          id: string;
          project_id: string;
          name: string;
          website_url: string | null;
          competitor_type: 'direct' | 'indirect' | 'open_source';
          pricing_summary: string | null;
          positioning_angle: string | null;
          one_star_complaints: Json;
          recommended_wedge: string;
          evidence_url: string | null;
          created_at: string;
        },
        'project_id' | 'name' | 'competitor_type' | 'recommended_wedge'
      >;
      radar_signals: TableDef<
        {
          id: string;
          project_id: string;
          platform: 'reddit' | 'x' | 'hn' | 'indiehackers' | 'threads';
          community_name: string | null;
          signal_type: 'pain_point' | 'feature_request' | 'competitor_churn' | 'tool_search';
          requested_feature: string | null;
          community_rule_warning: string | null;
          external_url: string;
          author_handle: string | null;
          post_title: string | null;
          post_snippet: string;
          pain_intent_score: number;
          matched_pain: string | null;
          drafted_public_reply: string | null;
          drafted_dm: string | null;
          status: 'new' | 'copied' | 'replied' | 'dismissed';
          published_at: string | null;
          created_at: string;
        },
        'project_id' | 'platform' | 'external_url' | 'post_snippet' | 'pain_intent_score'
      >;
      channel_guardrails: TableDef<
        {
          id: string;
          project_id: string;
          high_signal_channels: Json;
          dead_zone_channels: Json;
          smart_spend_rules: Json;
          money_traps: Json;
          tool_stack: Json;
          created_at: string;
        },
        'project_id'
      >;
      user_integrations: TableDef<
        {
          user_id: string;
          github_login: string | null;
          provider_token: string | null;
          needs_reauth: boolean;
          updated_at: string;
        },
        'user_id'
      >;
      scan_events: TableDef<
        {
          id: number;
          project_id: string;
          step: string;
          status: 'started' | 'ok' | 'warn' | 'error';
          duration_ms: number | null;
          detail: string | null;
          created_at: string;
        },
        'project_id' | 'step' | 'status'
      >;
      payments: TableDef<
        {
          id: string;
          user_id: string;
          project_id: string | null;
          provider: 'lemonsqueezy' | 'stripe';
          provider_event_id: string;
          amount_cents: number;
          currency: string;
          product_key: string;
          created_at: string;
        },
        'user_id' | 'provider' | 'provider_event_id' | 'amount_cents' | 'product_key'
      >;
      entitlements: TableDef<
        {
          id: string;
          user_id: string;
          project_id: string | null;
          tier: 'free' | 'validation_pass' | 'copilot' | 'radar_pro';
          granted_at: string;
          expires_at: string | null;
        },
        'user_id' | 'tier'
      >;
      unlimited_accounts: TableDef<
        {
          user_id: string;
          plan_tier: 'validation_pass' | 'radar_pro';
          note: string | null;
          granted_at: string;
        },
        'user_id'
      >;
      waitlist: TableDef<
        {
          id: string;
          email: string;
          tier_interest: string;
          created_at: string;
        },
        'email'
      >;
    };
    Views: Record<string, never>;
    Functions: {
      request_block_regeneration: {
        Args: { p_project_id: string; p_block_key: string };
        Returns: string;
      };
      free_radar_signal_id: { Args: { p_project_id: string }; Returns: string | null };
      free_radar_teasers: { Args: { p_project_id: string }; Returns: {
        id: string; platform: string; community_name: string | null; signal_type: string; pain_intent_score: number; hidden_count: number;
      }[] };
      has_project_pass: { Args: { p_project_id: string }; Returns: boolean };
      is_unlimited_account: { Args: { p_user_id: string }; Returns: boolean };
      report_preview: { Args: { p_project_id: string }; Returns: {
        has_copy: boolean; original_hero: string | null; original_subheadline: string | null; has_guardrails: boolean;
        go: number; no_go: number; spend: number; traps: number; tools: number;
      }[] };
      reserve_project_scan: { Args: {
        p_name: string | null; p_live_url: string | null; p_github_repo: string | null;
        p_price_point: string | null; p_project_id: string | null; p_intake: Json;
      }; Returns: { project_id: string; request_id: string }[] };
      save_project_report_block: { Args: {
        p_project_id: string; p_block_key: string; p_output: Json; p_model: string; p_duration: number; p_source_type: string; p_scan_request_id?: string | null;
      }; Returns: undefined };
      cancel_block_regeneration: { Args: { p_request_id: string }; Returns: undefined };
      reserve_dev_regeneration: {
        Args: { p_project_id: string; p_user_id: string; p_block_key: string };
        Returns: string;
      };
      record_validation_payment: { Args: {
        p_project_id: string; p_user_id: string; p_provider: string; p_event_id: string; p_amount: number; p_currency: string;
      }; Returns: 'invalid' | 'duplicate' | 'inserted' };
      match_tools_for_project: {
        Args: { query_embedding: string; match_count?: number };
        Returns: { slug: string; similarity: number }[];
      };
      store_github_token: {
        Args: { p_login: string | null; p_token: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
