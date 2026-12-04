/** Plataformas que se fala no feminino em português: "a Vercel", "na Netlify". */
const FEMININE_PLATFORMS: ReadonlySet<string> = new Set([
  "Vercel",
  "Netlify",
  "Cloudflare Pages",
  "DigitalOcean",
  "Azure",
  "Hostinger",
]);

/** As palavrinhas que vão antes do nome da plataforma, para o texto soar natural. */
export interface PlatformWords {
  /** "o GitHub", "a Vercel". */
  readonly the: string;
  /** "no GitHub", "na Vercel". */
  readonly at: string;
  /** "ao GitHub", "à Vercel". */
  readonly to: string;
  /** "do GitHub", "da Vercel". */
  readonly of: string;
}

export function platformWords(platform: string): PlatformWords {
  return FEMININE_PLATFORMS.has(platform)
    ? { the: `a ${platform}`, at: `na ${platform}`, to: `à ${platform}`, of: `da ${platform}` }
    : { the: `o ${platform}`, at: `no ${platform}`, to: `ao ${platform}`, of: `do ${platform}` };
}
