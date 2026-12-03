import type { NextConfig } from "next";

// Importar a configuração aqui faz o site falhar logo ao subir se faltar alguma variável.
import "./src/shared/environment/environment";
import { STATIC_SECURITY_HEADERS } from "./src/shared/security/security-headers";

const nextConfig: NextConfig = {
  // Os pacotes internos são publicados como código TypeScript; o Next compila junto.
  transpilePackages: [
    "@leakd/dados",
    "@leakd/execucao",
    "@leakd/interface",
    "@leakd/motor",
    "@leakd/sonda",
  ],
  poweredByHeader: false,
  reactStrictMode: true,
  headers: () => Promise.resolve([{ source: "/:path*", headers: [...STATIC_SECURITY_HEADERS] }]),
};

export default nextConfig;
