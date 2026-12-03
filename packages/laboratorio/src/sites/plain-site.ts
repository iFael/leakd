import type { LabSite } from "../lab-site";

export const PLAIN_SITE: LabSite = {
  name: "plain-site",
  description: "Um site simples, sem nenhuma pista de tecnologia",
  pages: {
    "/": { headers: { "content-type": "text/html" }, body: "<html><body>Olá</body></html>" },
  },
  expectedTechnologies: [],
  expectedFindings: [
    "secure-connection/no-https",
    "browser-protection/no-frame-protection",
    "browser-protection/no-content-security-policy",
    "browser-protection/no-content-type-protection",
    "privacy/no-privacy-policy",
  ],
};
