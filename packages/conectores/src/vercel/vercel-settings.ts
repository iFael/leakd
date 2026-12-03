/** O crachá do Leakd na Vercel (integração). Os segredos vêm do servidor, nunca do código. */
export interface VercelIntegrationSettings {
  /** O nome curto da integração na página pública (vercel.com/integrations/<slug>). */
  readonly slug: string;
  readonly clientId: string;
  /** Pede o acesso de 1 hora de cada instalação. Quem só lê (o vigia) também precisa. */
  readonly clientSecret: string;
  /**
   * O endereço de volta cadastrado na integração. Só quem liga contas (o site) precisa:
   * a Vercel confere que é o mesmo na troca do código da volta.
   */
  readonly redirectUri: string | null;
}

export const VERCEL_WEB = "https://vercel.com";
export const VERCEL_API = "https://api.vercel.com";
