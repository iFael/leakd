/** Rastreadores de visitas e anúncios que, pela LGPD, dependem do aceite da pessoa. */
const TRACKERS = [
  {
    name: "Google Analytics",
    pattern:
      /googletagmanager\.com\/(?:gtag\/js|gtm\.js)|google-analytics\.com\/(?:analytics|ga)\.js/i,
  },
  { name: "Meta Pixel", pattern: /connect\.facebook\.net\/[\w-]{2,10}\/fbevents\.js/i },
  { name: "Hotjar", pattern: /static\.hotjar\.com/i },
  { name: "Microsoft Clarity", pattern: /clarity\.ms\/tag/i },
  { name: "TikTok Pixel", pattern: /analytics\.tiktok\.com/i },
  { name: "LinkedIn Insight", pattern: /snap\.licdn\.com/i },
] as const;

/** Sinais de que o app pede o aceite antes: ferramentas de consentimento ou o modo de consentimento do Google. */
const CONSENT_SIGNS =
  /cookiebot|onetrust|cookielaw\.org|cookieyes|usercentrics|didomi|iubenda|termly|complianz|goadopt|cookie-?consent|klaro|osano|gtag\(\s{0,4}["']consent["']/i;

/** Os rastreadores ligados no texto da página e dos scripts, sem repetir. */
export function findTrackers(texts: readonly string[]): readonly string[] {
  return TRACKERS.filter((tracker) => texts.some((text) => tracker.pattern.test(text))).map(
    (tracker) => tracker.name,
  );
}

/** Se a página mostra algum jeito de pedir o aceite antes de rastrear. */
export function hasConsentTool(texts: readonly string[]): boolean {
  return texts.some((text) => CONSENT_SIGNS.test(text));
}
