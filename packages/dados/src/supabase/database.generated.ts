// Gerado pelo Supabase a partir do banco (só os tipos das tabelas). Não editar à mão:
// depois de cada migração, gerar de novo e trocar este arquivo.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      analyses: {
        Row: {
          app_id: string;
          findings: NonNullable<Json>;
          finished_at: string | null;
          id: string;
          owner_id: string;
          reports: NonNullable<Json>;
          requested_by: string;
          score: number | null;
          started_at: string;
          status: string;
          unreachable_reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_id: string;
          findings?: NonNullable<Json>;
          finished_at?: string | null;
          id?: string;
          owner_id: string;
          reports?: NonNullable<Json>;
          requested_by?: string;
          score?: number | null;
          started_at?: string;
          status: string;
          unreachable_reason?: string | null;
        };
        Update: {
          app_id?: string;
          findings?: NonNullable<Json>;
          finished_at?: string | null;
          id?: string;
          owner_id?: string;
          reports?: NonNullable<Json>;
          requested_by?: string;
          score?: number | null;
          started_at?: string;
          status?: string;
          unreachable_reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "analyses_app_id_owner_id_fkey";
            columns: ["app_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "apps";
            referencedColumns: ["id", "owner_id"];
          },
        ];
      };
      app_sources: {
        Row: {
          app_id: string;
          connection_id: string;
          created_at: string;
          external_project_id: string;
          kind: string;
          owner_id: string;
          project_label: string;
        };
        ComputedFields: never;
        Insert: {
          app_id: string;
          connection_id: string;
          created_at?: string;
          external_project_id: string;
          kind: string;
          owner_id: string;
          project_label: string;
        };
        Update: {
          app_id?: string;
          connection_id?: string;
          created_at?: string;
          external_project_id?: string;
          kind?: string;
          owner_id?: string;
          project_label?: string;
        };
        Relationships: [
          {
            foreignKeyName: "app_sources_app_id_owner_id_fkey";
            columns: ["app_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "apps";
            referencedColumns: ["id", "owner_id"];
          },
          {
            foreignKeyName: "app_sources_connection_id_owner_id_fkey";
            columns: ["connection_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "platform_connections";
            referencedColumns: ["id", "owner_id"];
          },
        ];
      };
      apps: {
        Row: {
          address: string;
          created_at: string;
          id: string;
          is_monitored: boolean;
          name: string;
          owner_id: string;
          ownership_method: string | null;
          ownership_token: string;
          ownership_verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          created_at?: string;
          id?: string;
          is_monitored?: boolean;
          name: string;
          owner_id?: string;
          ownership_method?: string | null;
          ownership_token?: string;
          ownership_verified_at?: string | null;
        };
        Update: {
          address?: string;
          created_at?: string;
          id?: string;
          is_monitored?: boolean;
          name?: string;
          owner_id?: string;
          ownership_method?: string | null;
          ownership_token?: string;
          ownership_verified_at?: string | null;
        };
        Relationships: [];
      };
      platform_connections: {
        Row: {
          account_label: string;
          created_at: string;
          external_account_id: string;
          id: string;
          owner_id: string;
          platform: string;
          sealed_access: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_label: string;
          created_at?: string;
          external_account_id: string;
          id?: string;
          owner_id: string;
          platform: string;
          sealed_access?: string | null;
          updated_at?: string;
        };
        Update: {
          account_label?: string;
          created_at?: string;
          external_account_id?: string;
          id?: string;
          owner_id?: string;
          platform?: string;
          sealed_access?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          alert_new_problem_email: boolean;
          alert_weekly_summary: boolean;
          created_at: string;
          display_name: string;
          has_seen_welcome: boolean;
          id: string;
          weekly_summary_sent_on: string | null;
        };
        ComputedFields: never;
        Insert: {
          alert_new_problem_email?: boolean;
          alert_weekly_summary?: boolean;
          created_at?: string;
          display_name?: string;
          has_seen_welcome?: boolean;
          id: string;
          weekly_summary_sent_on?: string | null;
        };
        Update: {
          alert_new_problem_email?: boolean;
          alert_weekly_summary?: boolean;
          created_at?: string;
          display_name?: string;
          has_seen_welcome?: boolean;
          id?: string;
          weekly_summary_sent_on?: string | null;
        };
        Relationships: [];
      };
      system_events: {
        Row: {
          details: NonNullable<Json>;
          duration_ms: number | null;
          event: string;
          id: number;
          level: string;
          occurred_at: string;
          outcome: string | null;
          source: string;
        };
        ComputedFields: never;
        Insert: {
          details?: NonNullable<Json>;
          duration_ms?: number | null;
          event: string;
          id?: never;
          level: string;
          occurred_at?: string;
          outcome?: string | null;
          source: string;
        };
        Update: {
          details?: NonNullable<Json>;
          duration_ms?: number | null;
          event?: string;
          id?: never;
          level?: string;
          occurred_at?: string;
          outcome?: string | null;
          source?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_own_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      monitored_owner_email: { Args: { owner: string }; Returns: string };
      prune_system_events: { Args: Record<PropertyKey, never>; Returns: number };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
