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
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          has_seen_welcome: boolean;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string;
          has_seen_welcome?: boolean;
          id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          has_seen_welcome?: boolean;
          id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_own_account: { Args: Record<PropertyKey, never>; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
