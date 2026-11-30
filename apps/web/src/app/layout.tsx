import "@leakd/interface/tokens.css";
import "./global.css";

import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactElement, ReactNode } from "react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leakd",
  description:
    "O Leakd verifica o seu app, encontra dados sensíveis expostos e mostra como corrigir.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): ReactElement {
  return (
    <html lang="pt-BR" data-theme="dark" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
