/** Plataformas mais usadas, mostradas primeiro. */
export const FEATURED_PLATFORMS = [
  "GitHub",
  "GitLab",
  "Bitbucket",
  "Vercel",
  "Netlify",
  "Render",
  "Supabase",
  "Firebase",
] as const;

/** As demais plataformas, que aparecem quando a pessoa pede para ver mais. */
export const OTHER_PLATFORMS = [
  "Railway",
  "Replit",
  "Heroku",
  "Cloudflare Pages",
  "DigitalOcean",
  "Fly.io",
  "AWS Amplify",
  "Lovable",
  "Bolt",
  "Azure",
  "Google Cloud",
  "Hostinger",
] as const;

/** Busca sem diferenciar maiúsculas de minúsculas. */
export function filterPlatforms(platforms: readonly string[], query: string): string[] {
  const normalizedQuery = query.trim().toLowerCase();
  return platforms.filter((platform) => platform.toLowerCase().includes(normalizedQuery));
}

export const ALL_PLATFORMS: readonly string[] = [...FEATURED_PLATFORMS, ...OTHER_PLATFORMS];

/** Confere se o nome veio da nossa lista, para não mostrar na tela um texto qualquer da URL. */
export function findPlatform(name: string | undefined): string | undefined {
  return ALL_PLATFORMS.find((platform) => platform === name);
}
