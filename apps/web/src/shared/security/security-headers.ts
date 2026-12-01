/**
 * Cabeçalhos de segurança enviados em todas as respostas (padrões de código, seção 7).
 * O CSP fica à parte porque muda a cada resposta (usa um nonce novo).
 */

const TWO_YEARS_IN_SECONDS = 63_072_000;
const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

export interface Header {
  readonly key: string;
  readonly value: string;
}

export const STATIC_SECURITY_HEADERS: readonly Header[] = [
  {
    key: "Strict-Transport-Security",
    value: `max-age=${String(TWO_YEARS_IN_SECONDS)}; includeSubDomains; preload`,
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

export interface ContentSecurityPolicyOptions {
  readonly nonce: string;
  readonly isDevelopment: boolean;
}

export function buildContentSecurityPolicy({
  nonce,
  isDevelopment,
}: ContentSecurityPolicyOptions): string {
  // Em desenvolvimento o React precisa de eval para mostrar erros; em produção, nunca.
  const developmentScriptSources = isDevelopment ? ["'unsafe-eval'"] : [];
  const directives = [
    "default-src 'self'",
    ["script-src 'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...developmentScriptSources].join(
      " ",
    ),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    // O anti-robô da Cloudflare (Turnstile) roda num quadro próprio na tela de entrar.
    `frame-src ${TURNSTILE_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ];
  return directives.join("; ");
}
