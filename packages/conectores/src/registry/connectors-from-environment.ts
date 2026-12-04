import { createGitHubConnector } from "../github/github-connector";
import type { GitHubAppSettings } from "../github/github-settings";
import { normalizePrivateKey } from "../github/private-key";
import type { Connector } from "../contract/connector";
import { createSupabaseConnector } from "../supabase/supabase-connector";
import type { SupabaseOAuthSettings } from "../supabase/supabase-settings";
import { createVercelConnector } from "../vercel/vercel-connector";
import type { VercelIntegrationSettings } from "../vercel/vercel-settings";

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
  const vercel = readVercelSettings(environment, use);
  const supabase = readSupabaseSettings(environment, use);
  return [
    ...(github === undefined ? [] : [createGitHubConnector(github)]),
    ...(vercel === undefined ? [] : [createVercelConnector(vercel)]),
    ...(supabase === undefined ? [] : [createSupabaseConnector(supabase)]),
  ];
}

function readGitHubSettings(
  environment: Environment,
  use: ConnectorUse,
): GitHubAppSettings | undefined {
  const slug = environment.GITHUB_APP_SLUG;
  const clientId = environment.GITHUB_APP_CLIENT_ID;
  const clientSecret = environment.GITHUB_APP_CLIENT_SECRET;
  const privateKey = normalizePrivateKey(environment.GITHUB_APP_PRIVATE_KEY ?? "");
  if (!slug || !clientId || privateKey === undefined) return undefined;
  if (use === "link-and-read" && !clientSecret) return undefined;
  return {
    slug,
    clientId,
    clientSecret: use === "link-and-read" && clientSecret ? clientSecret : null,
    privateKey,
  };
}

function readVercelSettings(
  environment: Environment,
  use: ConnectorUse,
): VercelIntegrationSettings | undefined {
  const slug = environment.VERCEL_INTEGRATION_SLUG;
  const clientId = environment.VERCEL_INTEGRATION_CLIENT_ID;
  const clientSecret = environment.VERCEL_INTEGRATION_CLIENT_SECRET;
  const redirectUri = environment.VERCEL_INTEGRATION_REDIRECT_URI;
  if (!slug || !clientId || !clientSecret) return undefined;
  if (use === "link-and-read" && !redirectUri) return undefined;
  return {
    slug,
    clientId,
    clientSecret,
    redirectUri: use === "link-and-read" && redirectUri ? redirectUri : null,
  };
}

function readSupabaseSettings(
  environment: Environment,
  use: ConnectorUse,
): SupabaseOAuthSettings | undefined {
  const clientId = environment.SUPABASE_OAUTH_CLIENT_ID;
  const clientSecret = environment.SUPABASE_OAUTH_CLIENT_SECRET;
  const redirectUri = environment.SUPABASE_OAUTH_REDIRECT_URI;
  if (!clientId || !clientSecret) return undefined;
  if (use === "link-and-read" && !redirectUri) return undefined;
  return {
    clientId,
    clientSecret,
    redirectUri: use === "link-and-read" && redirectUri ? redirectUri : null,
  };
}
