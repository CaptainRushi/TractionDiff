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
      block_regeneration_requests: TableDef<{
        id: string; project_id: string; user_id: string; block_key: string; created_at: string;
      }, 'project_id' | 'user_id' | 'block_key'>;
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
        unlocked_block_key: string | null; created_at: string;
      }, 'project_id' | 'phase_code' | 'animation_type' | 'message' | 'progress_pct'>;
      tools_catalog: TableDef<{
        slug: string; name: string; domain: string; icon_slug: string; category: string;
        pricing_model: string; short_pitch: string; website_url: string;
        compatible_stacks: string[]; solves_gaps: string[]; verified_at: string | null;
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
          platform: 'reddit' | 'x' | 'hn' | 'indiehackers';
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
          tier: 'free' | 'validation_pass' | 'copilot';
          granted_at: string;
          expires_at: string | null;
        },
        'user_id' | 'tier'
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
