import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

/** Um servidor com arquivos internos e páginas de desenvolvimento esquecidos na pasta publicada. */
export const FORGOTTEN_FILES_SITE: LabSite = {
  name: "forgotten-files-site",
  description: "Servidor com .env, pasta .git, documentação da API e phpinfo esquecidos no ar",
  isSecure: true,
  pages: {
    "/": {
      headers: {
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=31536000",
      },
      body: "<html><body>Loja</body></html>",
    },
    "/.env": { headers: { "content-type": "text/plain" }, body: "APP_NAME=loja\nDB_HOST=banco\n" },
    "/.git/HEAD": { headers: { "content-type": "text/plain" }, body: "ref: refs/heads/main\n" },
    "/swagger-ui.html": {
      headers: { "content-type": "text/html" },
      body: '<html><div id="swagger-ui"></div><script>SwaggerUIBundle({})</script></html>',
    },
    "/phpinfo.php": {
      headers: { "content-type": "text/html" },
      body: "<html><head><title>phpinfo()</title></head><body>PHP Version 8.2</body></html>",
    },
  },
  expectedTechnologies: [],
  expectedFindings: [
    "exposed-files/environment-file",
    "exposed-files/git-folder",
    "development-pages/api-docs-public",
    "development-pages/test-page",
    "privacy/no-privacy-policy",
  ],
};
