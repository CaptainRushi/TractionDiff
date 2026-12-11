export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      channel_guardrails: {
        Row: {
          created_at: string
          dead_zone_channels: NonNullable<Json>
          high_signal_channels: NonNullable<Json>
          id: string
          money_traps: NonNullable<Json>
          project_id: string
          smart_spend_rules: NonNullable<Json>
          tool_stack: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dead_zone_channels?: NonNullable<Json>
          high_signal_channels?: NonNullable<Json>
          id?: string
          money_traps?: NonNullable<Json>
          project_id: string
          smart_spend_rules?: NonNullable<Json>
          tool_stack?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          dead_zone_channels?: NonNullable<Json>
          high_signal_channels?: NonNullable<Json>
          id?: string
          money_traps?: NonNullable<Json>
          project_id?: string
          smart_spend_rules?: NonNullable<Json>
          tool_stack?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "channel_guardrails_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      competitors: {
        Row: {
          competitor_type: string
          created_at: string
          evidence_url: string | null
          id: string
          name: string
          one_star_complaints: NonNullable<Json>
          positioning_angle: string | null
          pricing_summary: string | null
          project_id: string
          recommended_wedge: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          competitor_type: string
          created_at?: string
          evidence_url?: string | null
          id?: string
          name: string
          one_star_complaints?: NonNullable<Json>
          positioning_angle?: string | null
          pricing_summary?: string | null
          project_id: string
          recommended_wedge: string
          website_url?: string | null
        }
        Update: {
          competitor_type?: string
          created_at?: string
          evidence_url?: string | null
          id?: string
          name?: string
          one_star_complaints?: NonNullable<Json>
          positioning_angle?: string | null
          pricing_summary?: string | null
          project_id?: string
          recommended_wedge?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competitors_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      copy_audits: {
        Row: {
          clarity_score: number | null
          created_at: string
          id: string
          jargon_flags: NonNullable<Json>
          original_hero: string | null
          original_subheadline: string | null
          project_id: string
          psychological_angle: string | null
          rewritten_bullets: NonNullable<Json>
          rewritten_hero: string
          rewritten_subheadline: string
          score_breakdown: NonNullable<Json>
          source_type: string
        }
        ComputedFields: never
        Insert: {
          clarity_score?: number | null
          created_at?: string
          id?: string
          jargon_flags?: NonNullable<Json>
          original_hero?: string | null
          original_subheadline?: string | null
          project_id: string
          psychological_angle?: string | null
          rewritten_bullets?: NonNullable<Json>
          rewritten_hero: string
          rewritten_subheadline: string
          score_breakdown?: NonNullable<Json>
          source_type: string
        }
        Update: {
          clarity_score?: number | null
          created_at?: string
          id?: string
          jargon_flags?: NonNullable<Json>
          original_hero?: string | null
          original_subheadline?: string | null
          project_id?: string
          psychological_angle?: string | null
          rewritten_bullets?: NonNullable<Json>
          rewritten_hero?: string
          rewritten_subheadline?: string
          score_breakdown?: NonNullable<Json>
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "copy_audits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          expires_at: string | null
          granted_at: string
          id: string
          project_id: string | null
          tier: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string | null
          granted_at?: string
          id?: string
          project_id?: string | null
          tier: string
          user_id: string
        }
        Update: {
          expires_at?: string | null
          granted_at?: string
          id?: string
          project_id?: string | null
          tier?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          product_key: string
          project_id: string | null
          provider: string
          provider_event_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          id?: string
          product_key: string
          project_id?: string | null
          provider: string
          provider_event_id: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          product_key?: string
          project_id?: string | null
          provider?: string
          provider_event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_features: {
        Row: {
          buyer_outcome: string
          category: string
          confidence: number
          created_at: string
          feature_name: string
          id: string
          project_id: string
          source_ref: string
          technical_description: string
        }
        ComputedFields: never
        Insert: {
          buyer_outcome: string
          category: string
          confidence?: number
          created_at?: string
          feature_name: string
          id?: string
          project_id: string
          source_ref: string
          technical_description: string
        }
        Update: {
          buyer_outcome?: string
          category?: string
          confidence?: number
          created_at?: string
          feature_name?: string
          id?: string
          project_id?: string
          source_ref?: string
          technical_description?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_features_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          clarity_score: number | null
          created_at: string
          github_repo: string | null
          id: string
          live_url: string | null
          micro_icps: NonNullable<Json>
          name: string
          price_point: string | null
          product_summary: string | null
          radar_keywords: string[]
          scan_completed_at: string | null
          scan_error: string | null
          scan_started_at: string | null
          scan_status: string
          scan_step: string | null
          scan_warnings: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clarity_score?: number | null
          created_at?: string
          github_repo?: string | null
          id?: string
          live_url?: string | null
          micro_icps?: NonNullable<Json>
          name: string
          price_point?: string | null
          product_summary?: string | null
          radar_keywords?: string[]
          scan_completed_at?: string | null
          scan_error?: string | null
          scan_started_at?: string | null
          scan_status?: string
          scan_step?: string | null
          scan_warnings?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          clarity_score?: number | null
          created_at?: string
          github_repo?: string | null
          id?: string
          live_url?: string | null
          micro_icps?: NonNullable<Json>
          name?: string
          price_point?: string | null
          product_summary?: string | null
          radar_keywords?: string[]
          scan_completed_at?: string | null
          scan_error?: string | null
          scan_started_at?: string | null
          scan_status?: string
          scan_step?: string | null
          scan_warnings?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      radar_signals: {
        Row: {
          author_handle: string | null
          created_at: string
          drafted_dm: string | null
          drafted_public_reply: string | null
          external_url: string
          id: string
          matched_pain: string | null
          pain_intent_score: number
          platform: string
          post_snippet: string
          post_title: string | null
          project_id: string
          published_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          author_handle?: string | null
          created_at?: string
          drafted_dm?: string | null
          drafted_public_reply?: string | null
          external_url: string
          id?: string
          matched_pain?: string | null
          pain_intent_score: number
          platform: string
          post_snippet: string
          post_title?: string | null
          project_id: string
          published_at?: string | null
          status?: string
        }
        Update: {
          author_handle?: string | null
          created_at?: string
          drafted_dm?: string | null
          drafted_public_reply?: string | null
          external_url?: string
          id?: string
          matched_pain?: string | null
          pain_intent_score?: number
          platform?: string
          post_snippet?: string
          post_title?: string | null
          project_id?: string
          published_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_signals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_events: {
        Row: {
          created_at: string
          detail: string | null
          duration_ms: number | null
          id: number
          project_id: string
          status: string
          step: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          duration_ms?: number | null
          id?: number
          project_id: string
          status: string
          step: string
        }
        Update: {
          created_at?: string
          detail?: string | null
          duration_ms?: number | null
          id?: number
          project_id?: string
          status?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_integrations: {
        Row: {
          github_login: string | null
          needs_reauth: boolean
          provider_token: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          github_login?: string | null
          needs_reauth?: boolean
          provider_token?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          github_login?: string | null
          needs_reauth?: boolean
          provider_token?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          tier_interest: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          tier_interest?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          tier_interest?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      store_github_token: {
        Args: { p_login: string | null; p_token: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
        "Tables"
      ] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
          "Views"
        ])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
      "Tables"
    ] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
        "Views"
      ])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
        "Tables"
      ]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
      "Tables"
    ][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
        "Tables"
      ]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]][
      "Tables"
    ][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]][
        "Enums"
      ]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]][
      "Enums"
    ][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]][
        "CompositeTypes"
      ]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]][
      "CompositeTypes"
    ][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
