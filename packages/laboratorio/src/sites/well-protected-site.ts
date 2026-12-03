import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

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
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
      },
      cookies: ["sessao=valor; Path=/; Secure; HttpOnly; SameSite=Lax"],
      body: [
        "<html><head>",
        '<script src="https://cdn.jsdelivr.net/npm/biblioteca@1.2.3/dist/biblioteca.min.js"',
        ' integrity="sha384-exemplo" crossorigin="anonymous"></script>',
        '<script src="/assets/app-5d6e.js"></script>',
        "</head><body>Tudo certo por aqui",
        '<footer><a href="/privacidade">Política de privacidade</a></footer></body></html>',
      ].join(""),
    },
    "/privacidade": {
      headers: { ...PROTECTIVE_HEADERS, "content-type": "text/html" },
      body: "<h1>Política de privacidade</h1><h2>Encarregado pelos dados pessoais</h2><p>privacidade@site.exemplo</p>",
    },
    "/assets/app-5d6e.js": {
      headers: { "content-type": "application/javascript" },
      body: 'const configuracao = { endereco: "/api" };',
    },
  },
  expectedTechnologies: [],
  expectedFindings: [],
};
