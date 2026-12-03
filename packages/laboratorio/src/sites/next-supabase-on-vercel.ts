import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

const SUPABASE_URL = "https://abcdefghijklmnopqrst.supabase.co";

export const NEXT_SUPABASE_ON_VERCEL: LabSite = {
  name: "next-supabase-on-vercel",
  description: "App em Next.js na Vercel, com banco e login no Supabase",
  pages: {
    "/": {
      headers: {
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=63072000",
        "x-vercel-id": "gru1::iad1::exemplo",
        "x-powered-by": "Next.js",
      },
      cookies: ["sb-abcdefghijklmnopqrst-auth-token=valor; Path=/; HttpOnly"],
      body: [
        "<html><body>",
        '<script src="/_next/static/chunks/main-a1b2.js"></script>',
        '<script id="__NEXT_DATA__" type="application/json">{}</script>',
        "</body></html>",
      ].join(""),
    },
    "/_next/static/chunks/main-a1b2.js": {
      headers: { "content-type": "application/javascript" },
      body: `const banco = createClient("${SUPABASE_URL}", chavePublica);`,
    },
  },
  dns: { CNAME: ["cname.vercel-dns.com."] },
  expectedTechnologies: ["supabase", "vercel", "nextjs", "react"],
  isSecure: true,
  expectedFindings: ["session-cookies/session-cookie-not-secure", "privacy/no-privacy-policy"],
};
