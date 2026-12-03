import type { LabSite } from "../lab-site";

/**
 * O site certo: tem tudo o que o Leakd confere. Nenhuma verificação pode
 * acusar problema aqui; é a prova contra alarme falso.
 */
export const WELL_PROTECTED_SITE: LabSite = {
  name: "well-protected-site",
  description: "Um site bem protegido, sem nenhum problema que o Leakd procura",
  isSecure: true,
  pages: {
    "/": {
      headers: {
        "content-type": "text/html",
        "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
      },
      body: "<html><body>Tudo certo por aqui</body></html>",
    },
  },
  expectedTechnologies: [],
  expectedFindings: [],
};
