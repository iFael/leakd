import { createGitHubConnector } from "../github/github-connector";
import type { GitHubAppSettings } from "../github/github-settings";
import type { Connector } from "../contract/connector";

export type Environment = Readonly<Record<string, string | undefined>>;

/**
 * Para que os conectores servem: o site liga contas e lê; o vigia só lê, e por isso
 * não recebe o segredo que liga contas.
 */
export type ConnectorUse = "link-and-read" | "read-only";

/**
 * Os conectores montados com as chaves do servidor, um por plataforma. Uma plataforma
 * sem as chaves configuradas fica de fora.
 */
export function connectorsFromEnvironment(
  environment: Environment,
  use: ConnectorUse,
): readonly Connector[] {
  const github = readGitHubSettings(environment, use);
  return github === undefined ? [] : [createGitHubConnector(github)];
}

function readGitHubSettings(
  environment: Environment,
  use: ConnectorUse,
): GitHubAppSettings | undefined {
  const slug = environment.GITHUB_APP_SLUG;
  const clientId = environment.GITHUB_APP_CLIENT_ID;
  const clientSecret = environment.GITHUB_APP_CLIENT_SECRET;
  const privateKey = environment.GITHUB_APP_PRIVATE_KEY;
  if (!slug || !clientId || !privateKey) return undefined;
  if (use === "link-and-read" && !clientSecret) return undefined;
  return {
    slug,
    clientId,
    clientSecret: use === "link-and-read" && clientSecret ? clientSecret : null,
    // Alguns painéis guardam a chave numa linha só, com "\n" escrito no lugar da quebra.
    privateKey: privateKey.replaceAll("\\n", "\n"),
  };
}
