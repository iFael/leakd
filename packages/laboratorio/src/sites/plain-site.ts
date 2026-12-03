import type { LabSite } from "../lab-site";

export const PLAIN_SITE: LabSite = {
  name: "plain-site",
  description: "Um site simples, sem nenhuma pista de tecnologia",
  pages: {
    "/": { headers: { "content-type": "text/html" }, body: "<html><body>Olá</body></html>" },
  },
  expectedTechnologies: [],
  expectedFindings: ["secure-connection/no-https"],
};
