import "@leakd/interface/tokens.css";
import "./global.css";

import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { connection } from "next/server";
import type { ReactElement, ReactNode } from "react";

import { environment } from "@/shared/environment/environment";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(environment.NEXT_PUBLIC_SITE_URL),
  title: { default: "Leakd", template: "%s · Leakd" },
  description:
    "O Leakd verifica o seu app, encontra dados sensíveis expostos e mostra como corrigir.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps): Promise<ReactElement> {
  // O CSP usa um nonce novo por resposta, então as páginas não podem ser geradas antes.
  await connection();
  return (
    <html lang="pt-BR" data-theme="dark" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
