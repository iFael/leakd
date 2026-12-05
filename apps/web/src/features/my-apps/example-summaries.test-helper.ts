import type { AppSummary } from "./app-summary";

/** Linhas de exemplo para os testes da tela. */
export const EXAMPLE_SUMMARIES: readonly AppSummary[] = [
  {
    id: "meuapp",
    name: "meuapp.com.br",
    source: "meuapp.com.br",
    score: 52,
    status: "danger",
    statusLabel: null,
    lastCheck: "há 2 minutos",
    analysisId: "analise-meuapp",
    isProven: true,
    isMonitored: true,
  },
  {
    id: "agenda-pro",
    name: "agenda-pro",
    source: "agenda-pro.vercel.app",
    sourceKinds: ["code", "hosting"],
    score: 71,
    status: "warning",
    statusLabel: null,
    lastCheck: "ontem",
    analysisId: "analise-agenda",
    isProven: true,
    isMonitored: false,
  },
  {
    id: "portfolio",
    name: "portfolio",
    source: "portfolio.exemplo.com",
    score: null,
    status: "idle",
    statusLabel: null,
    lastCheck: "nunca verificado",
    analysisId: null,
    isProven: false,
    isMonitored: false,
  },
];
