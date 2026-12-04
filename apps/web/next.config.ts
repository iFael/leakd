import type { NextConfig } from "next";

// Importar a configuração aqui faz o site falhar logo ao subir se faltar alguma variável.
import "./src/shared/environment/environment";
import { STATIC_SECURITY_HEADERS } from "./src/shared/security/security-headers";

/** O Chromium do navegador de análise, que a Vercel não acha sozinha ao montar as rotas. */
const CHROMIUM_FILES = [
  "../../node_modules/.pnpm/@sparticuz+chromium@*/node_modules/@sparticuz/chromium/bin/**/*",
];

/**
 * As telas de onde uma análise pode começar (as ações rodam junto com a tela). São padrões
 * de busca: colchetes seriam lidos como lista de letras, por isso a análise usa `*`.
 */
const ROUTES_THAT_ANALYZE = ["/meus-apps", "/provar", "/analises/*"];

const nextConfig: NextConfig = {
  // Os pacotes internos são publicados como código TypeScript; o Next compila junto.
  transpilePackages: [
    "@leakd/dados",
    "@leakd/execucao",
    "@leakd/interface",
    "@leakd/motor",
    "@leakd/navegador",
    "@leakd/sonda",
  ],
  // O navegador de análise roda como está: o Next não deve tentar empacotar o Chromium.
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: Object.fromEntries(
    ROUTES_THAT_ANALYZE.map((route) => [route, CHROMIUM_FILES]),
  ),
  poweredByHeader: false,
  reactStrictMode: true,
  headers: () => Promise.resolve([{ source: "/:path*", headers: [...STATIC_SECURITY_HEADERS] }]),
};

export default nextConfig;
