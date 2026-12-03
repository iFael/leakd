import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

// Montada na hora: o arquivo não pode ter nada com cara de chave de verdade.
const PAYMENT_SECRET = ["sk", "live", "Lab0".repeat(6)].join("_");

/** Um app que entrega demais no código que vai para o navegador. */
export const LEAKY_BUNDLE_SITE: LabSite = {
  name: "leaky-bundle-site",
  description:
    "App com chave secreta no código, mapas do código publicados e biblioteca antiga e sem trava",
  isSecure: true,
  pages: {
    "/": {
      headers: {
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=31536000",
      },
      body: [
        "<html><head>",
        '<script src="https://code.jquery.com/jquery-3.4.1.min.js"></script>',
        '<script src="/assets/index-9f8e.js"></script>',
        "</head><body></body></html>",
      ].join(""),
    },
    "/assets/index-9f8e.js": {
      headers: { "content-type": "application/javascript" },
      body: `const pagamento = "${PAYMENT_SECRET}";\n//# sourceMappingURL=index-9f8e.js.map`,
    },
    "/assets/index-9f8e.js.map": {
      headers: { "content-type": "application/json" },
      body: '{"version":3,"sources":["src/pagamento.ts"],"mappings":"AAAA"}',
    },
  },
  expectedTechnologies: [],
  expectedFindings: [
    "client-secrets/payment-key",
    "source-maps/source-map-public",
    "script-integrity/script-without-integrity",
    "vulnerable-libraries/vulnerable-library",
    "privacy/no-privacy-policy",
  ],
};
