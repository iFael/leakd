import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

export const VITE_DEV_SERVER: LabSite = {
  name: "vite-dev-server",
  description: "App publicado por engano em modo de desenvolvimento do Vite",
  pages: {
    "/": {
      headers: { ...PROTECTIVE_HEADERS, "content-type": "text/html" },
      body: [
        "<html><head>",
        '<script type="module" src="/@vite/client"></script>',
        '</head><body><div id="root"></div></body></html>',
      ].join(""),
    },
  },
  expectedTechnologies: ["vite-dev-server"],
  expectedFindings: [
    "secure-connection/no-https",
    "development-pages/development-mode",
    "privacy/no-privacy-policy",
  ],
};
