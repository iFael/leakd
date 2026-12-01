import type { Status } from "@leakd/interface";

export interface MonitoredApp {
  readonly id: string;
  readonly name: string;
  /** De onde o Leakd lê o app: link, repositório ou hospedagem. */
  readonly source: string;
  /** Nota de 0 a 100, ou null quando ainda não foi verificado. */
  readonly score: number | null;
  readonly status: Status;
  readonly lastCheck: string;
  readonly analysisId: string;
}

/** Apps de exemplo. Na Etapa 3 a lista vem da conta da pessoa. */
export const EXAMPLE_APPS: readonly MonitoredApp[] = [
  {
    id: "meuapp",
    name: "meuapp.com.br",
    source: "link + GitHub · minha-conta/meuapp",
    score: 52,
    status: "danger",
    lastCheck: "há 2 minutos",
    analysisId: "exemplo",
  },
  {
    id: "agenda-pro",
    name: "agenda-pro",
    source: "Vercel · agenda-pro.vercel.app",
    score: 71,
    status: "warning",
    lastCheck: "ontem",
    analysisId: "exemplo",
  },
  {
    id: "loja-da-ana",
    name: "loja-da-ana",
    source: "GitHub · minha-conta/loja-da-ana",
    score: 96,
    status: "secure",
    lastCheck: "há 3 dias",
    analysisId: "loja-da-ana",
  },
  {
    id: "portfolio",
    name: "portfolio",
    source: "link · portfolio.exemplo.com",
    score: null,
    status: "idle",
    lastCheck: "há 2 meses",
    analysisId: "fora-do-ar",
  },
];

/** Resumo do topo da tela, como "4 apps · 1 precisa de atenção agora". */
export function summarizeApps(apps: readonly MonitoredApp[]): string {
  if (apps.length === 0) {
    return "Nenhum app vigiado ainda";
  }
  const appCount = apps.length === 1 ? "1 app" : `${String(apps.length)} apps`;
  const dangerCount = apps.filter((app) => app.status === "danger").length;
  if (dangerCount === 0) {
    return `${appCount} · nenhum precisa de atenção agora`;
  }
  const verb = dangerCount === 1 ? "precisa" : "precisam";
  return `${appCount} · ${String(dangerCount)} ${verb} de atenção agora`;
}
