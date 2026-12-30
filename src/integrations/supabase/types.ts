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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      account_auth_audit: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          user_id?: string | null
        }
        Relationships: []
      }
      account_recovery_codes: {
        Row: {
          code_hash: string
          code_salt: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          code_salt: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          code_salt?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      account_security: {
        Row: {
          email_2fa_enabled: boolean
          email_2fa_enabled_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_2fa_enabled?: boolean
          email_2fa_enabled_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          email_2fa_enabled?: boolean
          email_2fa_enabled_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      achievements: {
        Row: {
          active: boolean
          category: string
          created_at: string
          deleted_at: string | null
          description: string
          icon: string
          id: string
          metric: string
          name: string
          rarity: string
          reward: string | null
          target: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          created_at?: string
          deleted_at?: string | null
          description: string
          icon?: string
          id?: string
          metric: string
          name: string
          rarity?: string
          reward?: string | null
          target: number
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          icon?: string
          id?: string
          metric?: string
          name?: string
          rarity?: string
          reward?: string | null
          target?: number
        }
        Relationships: []
      }
      admin_account_invites: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      email_2fa_challenges: {
        Row: {
          attempts: number
          code_hash: string
          code_salt: string
          created_at: string
          expires_at: string
          id: string
          invalidated_at: string | null
          purpose: string
          session_id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          code_salt: string
          created_at?: string
          expires_at?: string
          id?: string
          invalidated_at?: string | null
          purpose: string
          session_id: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          code_salt?: string
          created_at?: string
          expires_at?: string
          id?: string
          invalidated_at?: string | null
          purpose?: string
          session_id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_2fa_verified_sessions: {
        Row: {
          method: string
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          method: string
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          method?: string
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      minecraft_api_limits: {
        Row: {
          bucket: string
          hits: number
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
        }
        Update: {
          bucket?: string
          hits?: number
        }
        Relationships: []
      }
      minecraft_connections: {
        Row: {
          id: string
          identity_mode: string
          linked_at: string
          nickname: string
          player_uuid: string
          server_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          identity_mode: string
          linked_at?: string
          nickname: string
          player_uuid: string
          server_id?: string
          user_id: string
        }
        Update: {
          id?: string
          identity_mode?: string
          linked_at?: string
          nickname?: string
          player_uuid?: string
          server_id?: string
          user_id?: string
        }
        Relationships: []
      }
      minecraft_ingame_link_codes: {
        Row: {
          attempts: number
          cancelled_at: string | null
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          identity_mode: string
          nickname: string
          player_uuid: string
          server_id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          cancelled_at?: string | null
          code_hash: string
          created_at?: string
          expires_at?: string
          id?: string
          identity_mode: string
          nickname: string
          player_uuid: string
          server_id?: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          cancelled_at?: string | null
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          identity_mode?: string
          nickname?: string
          player_uuid?: string
          server_id?: string
          used_at?: string | null
        }
        Relationships: []
      }
      minecraft_link_audit: {
        Row: {
          action: string
          created_at: string
          id: string
          request_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          request_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          request_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      minecraft_link_receipts: {
        Row: {
          body_hash: string
          created_at: string
          event_id: string
          result: string
        }
        ComputedFields: never
        Insert: {
          body_hash: string
          created_at?: string
          event_id: string
          result: string
        }
        Update: {
          body_hash?: string
          created_at?: string
          event_id?: string
          result?: string
        }
        Relationships: []
      }
      minecraft_link_requests: {
        Row: {
          attempts: number
          cancelled_at: string | null
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          requested_nickname: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          cancelled_at?: string | null
          code_hash: string
          created_at?: string
          expires_at?: string
          id?: string
          requested_nickname: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          cancelled_at?: string | null
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          requested_nickname?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      minecraft_players: {
        Row: {
          achievements_public: boolean
          collection_public: boolean
          favorite_pokemon_id: string | null
          history_public: boolean
          id: string
          joined_at: string | null
          last_seen_at: string | null
          nickname: string
          online: boolean | null
          presence_expires_at: string | null
          profile_public: boolean
          skin_url: string | null
          source_version: number
          stats_public: boolean
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          achievements_public?: boolean
          collection_public?: boolean
          favorite_pokemon_id?: string | null
          history_public?: boolean
          id: string
          joined_at?: string | null
          last_seen_at?: string | null
          nickname: string
          online?: boolean | null
          presence_expires_at?: string | null
          profile_public?: boolean
          skin_url?: string | null
          source_version?: number
          stats_public?: boolean
          synced_at?: string
        }
        Update: {
          achievements_public?: boolean
          collection_public?: boolean
          favorite_pokemon_id?: string | null
          history_public?: boolean
          id?: string
          joined_at?: string | null
          last_seen_at?: string | null
          nickname?: string
          online?: boolean | null
          presence_expires_at?: string | null
          profile_public?: boolean
          skin_url?: string | null
          source_version?: number
          stats_public?: boolean
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minecraft_players_favorite_pokemon_id_fkey"
            columns: ["favorite_pokemon_id"]
            isOneToOne: false
            referencedRelation: "pokemon_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      minecraft_server_heartbeat: {
        Row: {
          id: boolean
          max_players: number | null
          minecraft_version: string
          mod_version: string
          observed_at: string
          online: boolean
          online_players: number | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          max_players?: number | null
          minecraft_version: string
          mod_version: string
          observed_at: string
          online: boolean
          online_players?: number | null
        }
        Update: {
          id?: boolean
          max_players?: number | null
          minecraft_version?: string
          mod_version?: string
          observed_at?: string
          online?: boolean
          online_players?: number | null
        }
        Relationships: []
      }
      player_achievements: {
        Row: {
          achievement_id: string
          player_id: string
          progress: number
          unlocked_at: string | null
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          player_id: string
          progress?: number
          unlocked_at?: string | null
        }
        Update: {
          achievement_id?: string
          player_id?: string
          progress?: number
          unlocked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_achievements_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "minecraft_players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_activities: {
        Row: {
          id: string
          kind: string
          occurred_at: string
          player_id: string
          shared: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          id: string
          kind: string
          occurred_at: string
          player_id: string
          shared?: boolean
          title: string
        }
        Update: {
          id?: string
          kind?: string
          occurred_at?: string
          player_id?: string
          shared?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_activities_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "minecraft_players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_collection: {
        Row: {
          captured_at: string | null
          favorite: boolean
          form: string | null
          id: string
          level: number | null
          player_id: string
          pokemon_id: string
          shared: boolean
        }
        ComputedFields: never
        Insert: {
          captured_at?: string | null
          favorite?: boolean
          form?: string | null
          id: string
          level?: number | null
          player_id: string
          pokemon_id: string
          shared?: boolean
        }
        Update: {
          captured_at?: string | null
          favorite?: boolean
          form?: string | null
          id?: string
          level?: number | null
          player_id?: string
          pokemon_id?: string
          shared?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "player_collection_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "minecraft_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_collection_pokemon_id_fkey"
            columns: ["pokemon_id"]
            isOneToOne: false
            referencedRelation: "pokemon_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      player_stats: {
        Row: {
          metrics: NonNullable<Json>
          player_id: string
        }
        ComputedFields: never
        Insert: {
          metrics?: NonNullable<Json>
          player_id: string
        }
        Update: {
          metrics?: NonNullable<Json>
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_stats_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "minecraft_players"
            referencedColumns: ["id"]
          },
        ]
      }
      pokemon_catalog: {
        Row: {
          availability: string
          details: NonNullable<Json>
          dex_number: number | null
          generation: number | null
          has_forms: boolean
          id: string
          image_url: string | null
          installation_id: string
          legendary: boolean
          mythical: boolean
          name: string
          primary_type: string
          rarity: string | null
          regional: boolean
          secondary_type: string | null
          source_mod: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          availability?: string
          details?: NonNullable<Json>
          dex_number?: number | null
          generation?: number | null
          has_forms?: boolean
          id: string
          image_url?: string | null
          installation_id?: string
          legendary?: boolean
          mythical?: boolean
          name: string
          primary_type: string
          rarity?: string | null
          regional?: boolean
          secondary_type?: string | null
          source_mod: string
          updated_at?: string
        }
        Update: {
          availability?: string
          details?: NonNullable<Json>
          dex_number?: number | null
          generation?: number | null
          has_forms?: boolean
          id?: string
          image_url?: string | null
          installation_id?: string
          legendary?: boolean
          mythical?: boolean
          name?: string
          primary_type?: string
          rarity?: string | null
          regional?: boolean
          secondary_type?: string | null
          source_mod?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pokemon_catalog_installation_id_fkey"
            columns: ["installation_id"]
            isOneToOne: false
            referencedRelation: "server_installations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      server_installations: {
        Row: {
          cobblemon_version: string
          cobbleverse_version: string
          datapacks: NonNullable<Json>
          fabric_version: string
          id: string
          minecraft_version: string
          mods: NonNullable<Json>
          source_version: number
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          cobblemon_version: string
          cobbleverse_version: string
          datapacks?: NonNullable<Json>
          fabric_version: string
          id?: string
          minecraft_version: string
          mods?: NonNullable<Json>
          source_version?: number
          synced_at?: string
        }
        Update: {
          cobblemon_version?: string
          cobbleverse_version?: string
          datapacks?: NonNullable<Json>
          fabric_version?: string
          id?: string
          minecraft_version?: string
          mods?: NonNullable<Json>
          source_version?: number
          synced_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          data: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_state: {
        Row: {
          data: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      sync_receipts: {
        Row: {
          body_hash: string
          id: string
          kind: string
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          body_hash: string
          id: string
          kind: string
          received_at?: string
          status?: string
        }
        Update: {
          body_hash?: string
          id?: string
          kind?: string
          received_at?: string
          status?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_deletion_ready: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      admin_disconnect_minecraft: { Args: { p_id: string }; Returns: undefined }
      apply_minecraft_snapshot: {
        Args: { p_event_id: string; p_hash: string; p_payload: Json }
        Returns: string
      }
      cancel_minecraft_link: { Args: { p_id: string }; Returns: undefined }
      confirm_minecraft_link: {
        Args: {
          p_body_hash: string
          p_code_hash: string
          p_event_id: string
          p_mode: string
          p_nickname: string
          p_uuid: string
        }
        Returns: string
      }
      consume_minecraft_rate_limit: {
        Args: { p_bucket: string; p_limit: number }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      initiate_minecraft_link: {
        Args: {
          p_body_hash: string
          p_event_id: string
          p_mode: string
          p_nickname: string
          p_uuid: string
        }
        Returns: Json
      }
      record_minecraft_heartbeat:
        | {
            Args: {
              p_minecraft_version: string
              p_mod_version: string
              p_observed_at: string
              p_online: boolean
              p_online_players: number
            }
            Returns: boolean
          }
        | {
            Args: {
              p_max_players?: number
              p_minecraft_version: string
              p_mod_version: string
              p_observed_at: string
              p_online: boolean
              p_online_players: number
            }
            Returns: boolean
          }
      request_minecraft_link: { Args: { p_nickname: string }; Returns: Json }
      server_accept_admin_invitation: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      server_admin_disconnect_minecraft: {
        Args: { p_admin_id: string; p_id: string }
        Returns: boolean
      }
      server_cancel_email_2fa_challenge: {
        Args: { p_challenge_id: string; p_reason: string; p_user_id: string }
        Returns: undefined
      }
      server_cancel_minecraft_link: {
        Args: { p_id: string; p_user_id: string }
        Returns: boolean
      }
      server_claim_minecraft_link_code: {
        Args: { p_code_hash: string; p_user_id: string }
        Returns: Json
      }
      server_create_email_2fa_challenge: {
        Args: { p_purpose: string; p_session_id: string; p_user_id: string }
        Returns: Json
      }
      server_generate_recovery_codes: {
        Args: { p_user_id: string }
        Returns: Json
      }
      server_get_email_2fa_status: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      server_record_auth_audit: {
        Args: { p_event_type: string; p_metadata?: Json; p_user_id: string }
        Returns: undefined
      }
      server_request_minecraft_link: {
        Args: { p_nickname: string; p_user_id: string }
        Returns: Json
      }
      server_revoke_other_2fa_sessions: {
        Args: { p_keep_session_id: string; p_user_id: string }
        Returns: number
      }
      server_user_disconnect_minecraft: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      server_verify_email_2fa_challenge: {
        Args: {
          p_code: string
          p_purpose: string
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      server_verify_recovery_code: {
        Args: { p_code: string; p_session_id: string; p_user_id: string }
        Returns: Json
      }
      session_2fa_satisfied: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      trusted_admin_identity: {
        Args: {
          p_email: string
          p_email_confirmed: boolean
          p_identity: Json
          p_provider: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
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
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
