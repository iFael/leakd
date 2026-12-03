import type { SafeEvidence } from "./safe-evidence";

export const SEVERITIES = ["critical", "high", "medium", "low"] as const;

export type Severity = (typeof SEVERITIES)[number];

/**
 * Um tipo de problema que uma verificação sabe apontar, como "site sem HTTPS".
 * Cada verificação lista todos os seus, para o guia de cada um ser conferido.
 */
export interface CheckProblem {
  /** Identificador estável dentro da verificação, como "no-https". */
  readonly id: string;
  readonly severity: Severity;
  /** O título que a pessoa vê, em português simples. */
  readonly title: string;
}

/** Um problema encontrado por uma verificação. */
export interface Finding {
  readonly checkId: string;
  /** Qual dos problemas da verificação foi encontrado. */
  readonly problemId: string;
  readonly severity: Severity;
  readonly title: string;
  /** Onde o problema está: um endereço, um arquivo ou o nome de uma tabela. */
  readonly location?: string;
  /** A prova do problema, sempre sem o conteúdo sensível. */
  readonly evidence?: SafeEvidence;
}

/** Onde e com que prova o problema apareceu. */
export interface FindingDetails {
  readonly location?: string;
  readonly evidence?: SafeEvidence;
}

/** Monta o problema encontrado a partir do tipo de problema da verificação. */
export function createFinding(
  checkId: string,
  problem: CheckProblem,
  details: FindingDetails = {},
): Finding {
  return {
    checkId,
    problemId: problem.id,
    severity: problem.severity,
    title: problem.title,
    ...(details.location === undefined ? {} : { location: details.location }),
    ...(details.evidence === undefined ? {} : { evidence: details.evidence }),
  };
}
