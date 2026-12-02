import type { TechnologyFingerprint } from "../fingerprint";

/** Serviços de fora que o app usa para login, pagamento, medição e erros. */
export const THIRD_PARTY_FINGERPRINTS: readonly TechnologyFingerprint[] = [
  {
    technology: { id: "clerk", name: "Clerk", kind: "authentication" },
    signals: [
      { source: "cookie", pattern: /^__client_uat/ },
      { source: "resource-url", pattern: /\/npm\/@clerk\/clerk-js|clerk\.[a-z0-9.-]+\/npm\//i },
    ],
  },
  {
    technology: { id: "auth0", name: "Auth0", kind: "authentication" },
    signals: [
      { source: "resource-url", pattern: /cdn\.auth0\.com\b/i },
      { source: "script", pattern: /[a-z0-9-]+\.(us\.|eu\.|au\.|jp\.)?auth0\.com\b/i },
    ],
  },
  {
    technology: { id: "stripe", name: "Stripe", kind: "payments" },
    signals: [{ source: "resource-url", pattern: /js\.stripe\.com\b/i }],
  },
  {
    technology: { id: "mercado-pago", name: "Mercado Pago", kind: "payments" },
    signals: [{ source: "resource-url", pattern: /sdk\.mercadopago\.com\b/i }],
  },
  {
    technology: { id: "google-analytics", name: "Google Analytics", kind: "analytics" },
    signals: [
      {
        source: "resource-url",
        pattern: /googletagmanager\.com\/gtag\/js|google-analytics\.com\/(analytics|ga)\.js/i,
      },
    ],
  },
  {
    technology: { id: "google-tag-manager", name: "Google Tag Manager", kind: "analytics" },
    signals: [{ source: "resource-url", pattern: /googletagmanager\.com\/gtm\.js/i }],
  },
  {
    technology: { id: "meta-pixel", name: "Pixel da Meta", kind: "analytics" },
    signals: [{ source: "resource-url", pattern: /connect\.facebook\.net\/[^/]+\/fbevents\.js/i }],
  },
  {
    technology: { id: "hotjar", name: "Hotjar", kind: "analytics" },
    signals: [{ source: "resource-url", pattern: /static\.hotjar\.com\b/i }],
  },
  {
    technology: { id: "sentry", name: "Sentry", kind: "monitoring" },
    signals: [
      { source: "resource-url", pattern: /browser\.sentry-cdn\.com\b/i },
      { source: "script", pattern: /\.ingest\.([a-z]+\.)?sentry\.io\b/i },
    ],
  },
];
