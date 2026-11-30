import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Os pacotes internos são publicados como código TypeScript; o Next compila junto.
  transpilePackages: ["@leakd/interface"],
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
