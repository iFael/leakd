import type { LabSite } from "../lab-site";

export const WORDPRESS_ON_APACHE: LabSite = {
  name: "wordpress-on-apache",
  description: "Site em WordPress num servidor Apache com PHP",
  pages: {
    "/": {
      headers: {
        "content-type": "text/html",
        server: "Apache/2.4.58 (Ubuntu)",
        "x-powered-by": "PHP/8.2.12",
        link: '<https://exemplo.com.br/wp-json/>; rel="https://api.w.org/"',
      },
      cookies: ["PHPSESSID=valor; path=/"],
      body: '<html><head><link rel="stylesheet" href="/wp-content/themes/tema/style.css"></head></html>',
    },
  },
  expectedTechnologies: ["php", "apache", "wordpress"],
  expectedFindings: [
    "secure-connection/no-https",
    "browser-protection/no-frame-protection",
    "browser-protection/no-content-security-policy",
    "browser-protection/no-content-type-protection",
    "session-cookies/session-cookie-readable",
    "information-leak/server-version",
    "privacy/no-privacy-policy",
  ],
};
