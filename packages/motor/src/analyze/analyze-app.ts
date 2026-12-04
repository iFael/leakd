import type { AdvisoryClient } from "../advisory/advisory-client";
import { UNAVAILABLE_ADVISORIES } from "../advisory/advisory-client";
import type { BrowserClient } from "../browser/browser-client";
import { UNAVAILABLE_BROWSER } from "../browser/browser-client";
import type { Check } from "../check/check";
import { CHECK_MODULES, GENERAL_CHECKS } from "../checks/check-catalog";
import type { InsideSources } from "../inside/inside-sources";
import { NO_INSIDE_SOURCES } from "../inside/inside-sources";
import type { CheckModule } from "../module/check-module";
import { selectChecks } from "../module/check-module";
import type { CheckReport } from "../run/run-checks";
import { runChecks } from "../run/run-checks";
import type { SnapshotSources } from "../technology/collect-snapshot";
import { collectSnapshot } from "../technology/collect-snapshot";
import type { DetectedTechnology } from "../technology/detect-technologies";
import { detectTechnologies } from "../technology/detect-technologies";

/** Quanto tempo cada verificação tem e quantas rodam juntas, para não pesar no app. */
export const ANALYSIS_SETTINGS = {
  timeLimitPerCheckMs: 45_000,
  concurrency: 3,
} as const;

/** O que a análise pode trocar: as verificações e os tempos, para os testes. */
export interface AnalysisCatalog {
  readonly generalChecks: readonly Check[];
  readonly modules: readonly CheckModule[];
  readonly timeLimitPerCheckMs: number;
  readonly concurrency: number;
}

const DEFAULT_CATALOG: AnalysisCatalog = {
  generalChecks: GENERAL_CHECKS,
  modules: CHECK_MODULES,
  ...ANALYSIS_SETTINGS,
};

/** O que a análise recebe: o app, as portas para a internet e o que foi lido por dentro. */
export interface AnalysisSources extends SnapshotSources {
  /** O que os conectores leram. Sem nada ligado, a análise olha só de fora. */
  readonly inside?: InsideSources;
  /** A base de falhas conhecidas. Sem ela, a verificação das bibliotecas do código não conclui. */
  readonly advisories?: AdvisoryClient;
  /** O navegador com travas. Sem ele, as verificações que precisam dele não concluem. */
  readonly browser?: BrowserClient;
}

export type AppAnalysis =
  | {
      readonly status: "completed";
      readonly technologies: readonly DetectedTechnology[];
      readonly reports: readonly CheckReport[];
    }
  /** A página do app não abriu. O motivo é um dos de WEB_FAILURES ou ACCESS_BLOCKED. */
  | { readonly status: "unreachable"; readonly reason: string };

/**
 * A página respondeu pedindo login ou negando acesso (401 ou 403), como a
 * proteção de prévias da Vercel. Analisar essa tela seria analisar o bloqueio,
 * não o app: o resultado sairia quase todo "não se aplica" e enganaria a pessoa.
 */
export const ACCESS_BLOCKED = "access-blocked";

const ACCESS_BLOCKED_STATUSES: ReadonlySet<number> = new Set([401, 403]);

/**
 * Analisa um app de ponta a ponta: visita a página só lendo, descobre do que o
 * app é feito e roda as verificações que se aplicam, de fora e por dentro. A prova de que o app é da
 * pessoa é conferida antes, por quem pede a análise.
 */
export async function analyzeApp(
  sources: AnalysisSources,
  catalog: AnalysisCatalog = DEFAULT_CATALOG,
): Promise<AppAnalysis> {
  const site = await collectSnapshot(sources);
  if (!site.isSuccess) return { status: "unreachable", reason: site.reason };
  if (ACCESS_BLOCKED_STATUSES.has(site.value.status)) {
    return { status: "unreachable", reason: ACCESS_BLOCKED };
  }
  const technologies = detectTechnologies(site.value);
  const checks = selectChecks({
    generalChecks: catalog.generalChecks,
    modules: catalog.modules,
    detected: technologies,
  });
  const reports = await runChecks({
    checks,
    context: {
      target: sources.target,
      site: site.value,
      technologies,
      web: sources.web,
      dns: sources.dns,
      inside: sources.inside ?? NO_INSIDE_SOURCES,
      advisories: sources.advisories ?? UNAVAILABLE_ADVISORIES,
      browser: sources.browser ?? UNAVAILABLE_BROWSER,
    },
    timeLimitPerCheckMs: catalog.timeLimitPerCheckMs,
    concurrency: catalog.concurrency,
  });
  return { status: "completed", technologies, reports };
}
