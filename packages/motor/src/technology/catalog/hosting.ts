import type { TechnologyFingerprint } from "../fingerprint";

/** Onde o app está hospedado e por onde o acesso passa. */
export const HOSTING_FINGERPRINTS: readonly TechnologyFingerprint[] = [
  {
    technology: { id: "vercel", name: "Vercel", kind: "hosting" },
    signals: [
      { source: "header", name: "x-vercel-id" },
      { source: "header", name: "server", pattern: /^Vercel$/i },
      { source: "dns-alias", pattern: /\.vercel-dns\.com\.?$|\.vercel\.app\.?$/i },
    ],
  },
  {
    technology: { id: "netlify", name: "Netlify", kind: "hosting" },
    signals: [
      { source: "header", name: "x-nf-request-id" },
      { source: "header", name: "server", pattern: /^Netlify$/i },
      { source: "dns-alias", pattern: /\.netlify\.app\.?$/i },
    ],
  },
  {
    technology: { id: "github-pages", name: "GitHub Pages", kind: "hosting" },
    signals: [
      { source: "header", name: "server", pattern: /^GitHub\.com$/i },
      { source: "dns-alias", pattern: /\.github\.io\.?$/i },
    ],
  },
  {
    technology: { id: "render", name: "Render", kind: "hosting" },
    signals: [
      { source: "header", name: "rndr-id" },
      { source: "dns-alias", pattern: /\.onrender\.com\.?$/i },
    ],
  },
  {
    technology: { id: "fly", name: "Fly.io", kind: "hosting" },
    signals: [
      { source: "header", name: "fly-request-id" },
      { source: "dns-alias", pattern: /\.fly\.dev\.?$/i },
    ],
  },
  {
    technology: { id: "heroku", name: "Heroku", kind: "hosting" },
    signals: [{ source: "dns-alias", pattern: /\.herokudns\.com\.?$|\.herokuapp\.com\.?$/i }],
  },
  {
    technology: { id: "azure-app-service", name: "Azure App Service", kind: "hosting" },
    signals: [{ source: "dns-alias", pattern: /\.azurewebsites\.net\.?$/i }],
  },
  {
    technology: { id: "firebase-hosting", name: "Firebase Hosting", kind: "hosting" },
    signals: [{ source: "dns-alias", pattern: /\.web\.app\.?$|\.firebaseapp\.com\.?$/i }],
  },
  {
    technology: { id: "cloudflare", name: "Cloudflare", kind: "network" },
    signals: [
      { source: "header", name: "cf-ray" },
      { source: "header", name: "server", pattern: /^cloudflare$/i },
    ],
  },
  {
    technology: { id: "aws-cloudfront", name: "Amazon CloudFront", kind: "network" },
    signals: [
      { source: "header", name: "x-amz-cf-id" },
      { source: "dns-alias", pattern: /\.cloudfront\.net\.?$/i },
    ],
  },
];
