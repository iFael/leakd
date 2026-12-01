interface SiteOriginSource {
  readonly siteUrl: string;
  readonly vercelEnvironment?: string | undefined;
  readonly vercelBranchUrl?: string | undefined;
}

/**
 * O endereço para onde o login devolve a pessoa. Na prévia da Vercel é o
 * endereço da própria prévia; no site de verdade, o endereço público.
 * Os dois precisam estar na lista de endereços liberados do Supabase.
 */
export function siteOrigin({
  siteUrl,
  vercelEnvironment,
  vercelBranchUrl,
}: SiteOriginSource): string {
  const isPreview = vercelEnvironment === "preview" && vercelBranchUrl !== undefined;
  return isPreview ? `https://${vercelBranchUrl}` : siteUrl;
}
