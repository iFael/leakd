/** O crachá do Leakd no GitHub (GitHub App). Os segredos vêm do servidor, nunca do código. */
export interface GitHubAppSettings {
  /** O nome curto do app na página pública (github.com/apps/<slug>). */
  readonly slug: string;
  readonly clientId: string;
  /** Só quem liga contas (o site) precisa. Quem só lê, como o vigia, fica sem ele. */
  readonly clientSecret: string | null;
  /** A chave privada do app (PEM), que assina o pedido de acesso de 1 hora. */
  readonly privateKey: string;
}

export const GITHUB_WEB = "https://github.com";
export const GITHUB_API = "https://api.github.com";
/** Para onde o GitHub manda o download do código. */
export const GITHUB_CODELOAD = "https://codeload.github.com";

/** Só o que o Leakd precisa: ler o código. Nunca escrita. */
export const READ_ONLY_PERMISSIONS = { contents: "read", metadata: "read" } as const;
