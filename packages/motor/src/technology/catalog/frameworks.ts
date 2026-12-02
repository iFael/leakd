import type { TechnologyFingerprint } from "../fingerprint";

/** Como o app foi construído e o que responde por ele. */
export const FRAMEWORK_FINGERPRINTS: readonly TechnologyFingerprint[] = [
  {
    technology: { id: "nextjs", name: "Next.js", kind: "framework" },
    signals: [
      { source: "header", name: "x-powered-by", pattern: /Next\.js/i },
      { source: "html", pattern: /id="__NEXT_DATA__"|self\.__next_f/ },
      { source: "resource-url", pattern: /\/_next\/static\//i },
    ],
    implies: ["react"],
  },
  {
    technology: { id: "nuxt", name: "Nuxt", kind: "framework" },
    signals: [
      { source: "html", pattern: /window\.__NUXT__|id="__nuxt"/ },
      { source: "resource-url", pattern: /\/_nuxt\//i },
    ],
    implies: ["vue"],
  },
  {
    technology: { id: "react", name: "React", kind: "framework" },
    signals: [{ source: "script", pattern: /react-dom\.production|__reactContainer\$/ }],
  },
  {
    technology: { id: "vue", name: "Vue", kind: "framework" },
    signals: [{ source: "html", pattern: /\sdata-v-[a-f0-9]{8}[\s>=]/ }],
  },
  {
    technology: {
      id: "vite-dev-server",
      name: "Vite em modo de desenvolvimento",
      kind: "framework",
    },
    signals: [{ source: "html", pattern: /\/@vite\/client/ }],
  },
  {
    technology: { id: "express", name: "Express", kind: "server" },
    signals: [{ source: "header", name: "x-powered-by", pattern: /^Express$/i }],
  },
  {
    technology: { id: "php", name: "PHP", kind: "server" },
    signals: [
      { source: "header", name: "x-powered-by", pattern: /PHP/i },
      { source: "cookie", pattern: /^PHPSESSID$/ },
    ],
  },
  {
    technology: { id: "aspnet", name: "ASP.NET", kind: "server" },
    signals: [
      { source: "header", name: "x-powered-by", pattern: /ASP\.NET/i },
      { source: "header", name: "x-aspnet-version" },
      { source: "cookie", pattern: /^ASP\.NET_SessionId$/ },
    ],
  },
  {
    technology: { id: "nginx", name: "nginx", kind: "server" },
    signals: [{ source: "header", name: "server", pattern: /^nginx/i }],
  },
  {
    technology: { id: "apache", name: "Apache", kind: "server" },
    signals: [{ source: "header", name: "server", pattern: /^Apache/i }],
  },
  {
    technology: { id: "wordpress", name: "WordPress", kind: "content-management" },
    signals: [
      { source: "html", pattern: /\/wp-content\/|\/wp-includes\// },
      { source: "header", name: "link", pattern: /api\.w\.org/i },
    ],
    implies: ["php"],
  },
  {
    technology: { id: "shopify", name: "Shopify", kind: "content-management" },
    signals: [
      { source: "resource-url", pattern: /cdn\.shopify\.com\b/i },
      { source: "header", name: "x-shopid" },
    ],
  },
];
