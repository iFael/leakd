/** O app de autorização do Leakd no Supabase. Os segredos vêm do servidor, nunca do código. */
export interface SupabaseOAuthSettings {
  readonly clientId: string;
  /** Renova o acesso a cada uso. Quem só lê (o vigia) também precisa. */
  readonly clientSecret: string;
  /**
   * O endereço de volta cadastrado no app. Só quem liga contas (o site) precisa: o
   * Supabase confere que é o mesmo na troca do código da volta.
   */
  readonly redirectUri: string | null;
}

export const SUPABASE_API = "https://api.supabase.com";
