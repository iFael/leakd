import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

/** O site de mentira que o motor usa para se passar por "outro site" nos pedidos. */
const FOREIGN_ORIGIN = "https://site-de-teste.leakd.invalid";

/** Uma API que libera qualquer site com o login junto e mostra detalhes internos quando dá erro. */
export const CARELESS_API_SITE: LabSite = {
  name: "careless-api-site",
  description: "API que aceita qualquer site com o login junto e mostra a pilha de erro",
  isSecure: true,
  pages: {
    "/": {
      headers: {
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=31536000",
        server: "nginx/1.25.3",
      },
      body: "<html><body>Painel</body></html>",
    },
    "/api/": {
      headers: {
        "content-type": "application/json",
        "access-control-allow-origin": FOREIGN_ORIGIN,
        "access-control-allow-credentials": "true",
      },
      body: '{"status":"ok"}',
    },
    "/leakd-pagina-que-nao-existe": {
      status: 500,
      headers: { "content-type": "text/plain" },
      body: "Error: rota\n    at Layer.handle (/srv/app/node_modules/express/lib/router/layer.js:95:5)",
    },
  },
  expectedTechnologies: ["nginx"],
  expectedFindings: [
    "cross-site-access/any-site-with-login",
    "information-leak/error-details",
    "information-leak/server-version",
  ],
};
