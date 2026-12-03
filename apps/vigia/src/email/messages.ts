import type { EmailContent } from "./layout";

/** Um problema novo, como o e-mail mostra: só o título e a gravidade, nunca a pista. */
export interface NewProblem {
  readonly title: string;
  readonly severity: "critical" | "high" | "medium" | "low";
}

const SEVERITY_NAMES: Readonly<Record<NewProblem["severity"], string>> = {
  critical: "crítico",
  high: "alto",
  medium: "médio",
  low: "baixo",
};

/** Mostra no máximo 5 problemas; o resto fica na tela da análise. */
const MAXIMUM_LISTED = 5;

const MANAGE_ALERTS =
  "Você recebe este aviso porque a vigilância deste app está ligada. Dá para mudar os avisos em Configurações.";

function greeting(displayName: string): string {
  const firstName = displayName.trim().replace(/\s.*$/s, "");
  return firstName === "" ? "Olá!" : `Olá, ${firstName}!`;
}

/** Limpa o nome do app para caber no assunto: sem quebra de linha e curto. */
export function subjectName(appName: string): string {
  return appName
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 60);
}

export interface NewProblemsNotice {
  readonly displayName: string;
  readonly appName: string;
  readonly problems: readonly NewProblem[];
  readonly analysisUrl: string;
}

export function newProblemsEmail({
  displayName,
  appName,
  problems,
  analysisUrl,
}: NewProblemsNotice): { readonly subject: string; readonly content: EmailContent } {
  const count =
    problems.length === 1 ? "1 problema novo" : `${String(problems.length)} problemas novos`;
  const listed = problems
    .slice(0, MAXIMUM_LISTED)
    .map((problem) => `${problem.title} (${SEVERITY_NAMES[problem.severity]})`);
  const hidden = problems.length - listed.length;
  return {
    subject: `${count} em ${subjectName(appName)}`,
    content: {
      preview: `A verificação semanal achou ${count} em ${appName}.`,
      title: `${count} em ${appName}`,
      paragraphs: [
        greeting(displayName),
        "A verificação semanal achou falhas que não existiam na verificação anterior. Veja o que mudou e como corrigir.",
      ],
      items: hidden > 0 ? [...listed, `e mais ${String(hidden)}`] : listed,
      button: { label: "Ver a verificação", url: analysisUrl },
      footnote: MANAGE_ALERTS,
    },
  };
}

export function proofGoneEmail(
  displayName: string,
  appName: string,
  proveUrl: string,
): { readonly subject: string; readonly content: EmailContent } {
  return {
    subject: `A vigilância de ${subjectName(appName)} parou`,
    content: {
      preview: `O código de prova não está mais em ${appName}.`,
      title: `A vigilância de ${appName} parou`,
      paragraphs: [
        greeting(displayName),
        "O código que prova que o app é seu não está mais no site nem no domínio. Sem ele, o Leakd não verifica o app.",
        "Coloque o código de volta e confirme de novo para a vigilância voltar.",
      ],
      button: { label: "Provar que o app é seu", url: proveUrl },
      footnote: MANAGE_ALERTS,
    },
  };
}

export interface SummaryLine {
  readonly name: string;
  readonly score: number | null;
}

export function weeklySummaryEmail(
  displayName: string,
  apps: readonly SummaryLine[],
  myAppsUrl: string,
): { readonly subject: string; readonly content: EmailContent } {
  return {
    subject: "Resumo semanal dos seus apps",
    content: {
      preview: "A nota de cada app vigiado nesta semana.",
      title: "Resumo semanal",
      paragraphs: [greeting(displayName), "A nota mais recente de cada app vigiado:"],
      items: apps.map((app) =>
        app.score === null
          ? `${app.name}: ainda sem nota`
          : `${app.name}: ${String(app.score)} de 100`,
      ),
      button: { label: "Ver meus apps", url: myAppsUrl },
      footnote: "Você recebe este resumo porque pediu. Dá para desligar em Configurações.",
    },
  };
}
