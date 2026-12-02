import type { SafeEvidence } from "./safe-evidence";

export const SEVERITIES = ["critical", "high", "medium", "low"] as const;

export type Severity = (typeof SEVERITIES)[number];

/** Um problema encontrado por uma verificação. */
export interface Finding {
  readonly checkId: string;
  readonly severity: Severity;
  readonly title: string;
  /** Onde o problema está: um endereço, um arquivo ou o nome de uma tabela. */
  readonly location?: string;
  /** A prova do problema, sempre sem o conteúdo sensível. */
  readonly evidence?: SafeEvidence;
}
