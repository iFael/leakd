/**
 * Endereços de hospedagem compartilhada: o app ganha um subdomínio, mas o DNS
 * e os e-mails do domínio são da plataforma, não da pessoa.
 */
const SHARED_HOSTING_SUFFIXES = [
  "vercel.app",
  "netlify.app",
  "pages.dev",
  "workers.dev",
  "web.app",
  "firebaseapp.com",
  "github.io",
  "gitlab.io",
  "herokuapp.com",
  "onrender.com",
  "fly.dev",
  "railway.app",
  "up.railway.app",
  "lovable.app",
  "replit.app",
  "repl.co",
  "glitch.me",
  "surge.sh",
  "azurewebsites.net",
  "amplifyapp.com",
  "cloudfront.net",
  "supabase.co",
] as const;

// Segundo nível usado como sufixo em domínios de país (ex.: .com.br, .co.uk).
const COUNTRY_SECOND_LEVEL =
  /^(?:com|net|org|gov|edu|co|ac|app|art|blog|dev|eco|adv|ind|inf|med|tv)$/;

/** O nome do site a partir do endereço, em minúsculas. */
export function siteHostname(url: string): string {
  return new URL(url).hostname.toLowerCase();
}

/** Se o endereço é um IP, e não um nome de domínio. */
export function isIpAddress(hostname: string): boolean {
  return /^[\d.]{7,15}$/.test(hostname) || hostname.includes(":") || hostname.startsWith("[");
}

/** Se o site está num subdomínio de uma plataforma de hospedagem compartilhada. */
export function isOnSharedHosting(hostname: string): boolean {
  return SHARED_HOSTING_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
  );
}

/**
 * O próprio nome e os domínios acima dele, até o domínio registrado (ex.:
 * app.loja.com.br → app.loja.com.br, loja.com.br). Nunca sobe até o sufixo público.
 */
export function domainAndParents(hostname: string): readonly string[] {
  const labels = hostname.split(".");
  const tld = labels.at(-1) ?? "";
  const second = labels.at(-2) ?? "";
  const minimum = tld.length === 2 && COUNTRY_SECOND_LEVEL.test(second) ? 3 : 2;
  const names: string[] = [];
  for (let start = 0; labels.length - start >= minimum; start += 1) {
    names.push(labels.slice(start).join("."));
  }
  return names;
}

/** O domínio registrado do site (o último de `domainAndParents`). */
export function registeredDomain(hostname: string): string | undefined {
  return domainAndParents(hostname).at(-1);
}
