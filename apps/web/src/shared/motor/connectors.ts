import "server-only";

import { createGitHubConnector } from "@leakd/conectores";
import type { Connector, GitHubAppSettings } from "@leakd/conectores";

type Environment = Readonly<Record<string, string | undefined>>;

let connectors: readonly Connector[] | undefined;

/**
 * Os conectores que o site usa, um por plataforma, montados com as chaves do servidor.
 * Uma plataforma sem as chaves configuradas fica de fora e não aparece para ligar.
 */
export function getConnectors(): readonly Connector[] {
  connectors ??= buildConnectors(process.env);
  return connectors;
}

export function buildConnectors(environment: Environment): readonly Connector[] {
  const github = readGitHubSettings(environment);
  return github === undefined ? [] : [createGitHubConnector(github)];
}

function readGitHubSettings(environment: Environment): GitHubAppSettings | undefined {
  const slug = environment.GITHUB_APP_SLUG;
  const clientId = environment.GITHUB_APP_CLIENT_ID;
  const clientSecret = environment.GITHUB_APP_CLIENT_SECRET;
  const privateKey = environment.GITHUB_APP_PRIVATE_KEY;
  if (!slug || !clientId || !clientSecret || !privateKey) return undefined;
  // Alguns painéis guardam a chave numa linha só, com "\n" escrito no lugar da quebra.
  return { slug, clientId, clientSecret, privateKey: privateKey.replaceAll("\\n", "\n") };
}
