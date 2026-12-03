import type { LabSite } from "../lab-site";
import { PROTECTIVE_HEADERS } from "./protective-headers";

export const FIREBASE_SPA_ON_NETLIFY: LabSite = {
  name: "firebase-spa-on-netlify",
  description: "App de página única na Netlify, com banco e arquivos no Firebase",
  pages: {
    "/": {
      headers: {
        ...PROTECTIVE_HEADERS,
        "content-type": "text/html",
        "strict-transport-security": "max-age=31536000",
        "x-nf-request-id": "01EXEMPLO",
      },
      body: [
        "<html><head>",
        '<script async src="https://www.googletagmanager.com/gtag/js?id=G-EXEMPLO"></script>',
        '<script type="module" src="/assets/index-c3d4.js"></script>',
        '</head><body><div id="app"></div></body></html>',
      ].join(""),
    },
    "/assets/index-c3d4.js": {
      headers: { "content-type": "application/javascript" },
      body: [
        "const configuracao = {",
        'databaseURL: "https://meu-app-exemplo.firebaseio.com",',
        'storageBucket: "meu-app-exemplo.appspot.com" };',
      ].join(""),
    },
  },
  expectedTechnologies: ["firebase", "firebase-storage", "netlify", "google-analytics"],
  isSecure: true,
  expectedFindings: ["privacy/no-privacy-policy", "privacy/trackers-without-consent"],
};
