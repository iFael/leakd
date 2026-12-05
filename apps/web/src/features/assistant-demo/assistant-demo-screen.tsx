import { StatusIndicator } from "@leakd/interface";
import type { ReactElement } from "react";

import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";
import { scoreOf, sortBySeverity } from "@/features/analysis/describe-analysis";

const WINDOW_CLASSES = "min-w-0 overflow-hidden rounded-lg border border-border bg-surface";
const WINDOW_TITLE_CLASSES =
  "border-b border-border px-4 py-3 text-small font-semibold text-muted-foreground";
const USER_MESSAGE_CLASSES = "max-w-[80%] self-end rounded-md bg-surface-raised px-3 py-2";
const TOOL_CALL_CLASSES = "font-mono text-muted-foreground";
const ASSISTANT_MESSAGE_CLASSES = "flex flex-col items-start gap-2";

/** Nota de exemplo depois que o assistente corrige tudo. */
const SCORE_AFTER_FIXES = 94;

/** Mostra como o Leakd aparece dentro do assistente de IA e no terminal (chega na Etapa 9). */
export function AssistantDemoScreen(): ReactElement {
  return (
    <div className="flex w-full max-w-[1040px] flex-col gap-8">
      <header>
        <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Sem sair de onde você cria.</h1>
        <p className="mt-3 text-body-lg text-muted-foreground">
          Demonstração fictícia de recursos planejados. A integração com assistentes de IA e o
          terminal ainda não estão disponíveis; nenhum comando é executado.
        </p>
      </header>
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        <ChatExample />
        <TerminalExample />
      </div>
    </div>
  );
}

function ChatExample(): ReactElement {
  const findings = sortBySeverity(EXAMPLE_ANALYSIS.findings);
  return (
    <section className={WINDOW_CLASSES} aria-labelledby="exemplo-assistente">
      <h2 id="exemplo-assistente" className={WINDOW_TITLE_CLASSES}>
        No assistente de IA
      </h2>
      <div className="flex flex-col gap-3 p-4 text-small">
        <p className={USER_MESSAGE_CLASSES}>verifica a segurança do meu app com o Leakd</p>
        <p className={TOOL_CALL_CLASSES}>usando Leakd · verificar_app</p>
        <div className={ASSISTANT_MESSAGE_CLASSES}>
          <p>
            Nota <strong>{scoreOf(EXAMPLE_ANALYSIS)} de 100</strong>. O Leakd encontrou{" "}
            {findings.length} problemas:
          </p>
          <ul className="list-disc pl-6">
            {findings.map((finding) => (
              <li key={finding.id}>{finding.title}</li>
            ))}
          </ul>
          <p>Quer que eu corrija os três?</p>
        </div>
        <p className={USER_MESSAGE_CLASSES}>pode corrigir</p>
        <p className={TOOL_CALL_CLASSES}>editou 3 arquivos · usando Leakd · verificar_app</p>
        <div className={ASSISTANT_MESSAGE_CLASSES}>
          <p>
            Pronto. Nova nota <strong>{SCORE_AFTER_FIXES} de 100</strong>.
          </p>
          <StatusIndicator status="secure" />
        </div>
      </div>
    </section>
  );
}

function TerminalExample(): ReactElement {
  return (
    <section className={WINDOW_CLASSES} aria-labelledby="exemplo-terminal">
      <h2 id="exemplo-terminal" className={WINDOW_TITLE_CLASSES}>
        No terminal
      </h2>
      <pre className="p-4 font-mono text-small leading-(--text-code--line-height) wrap-anywhere whitespace-pre-wrap">
        {[
          "~/meu-app $ [comando ilustrativo]",
          "leakd  verificando meu-app…",
          "  ✓ código            218 arquivos",
          "  ✓ bibliotecas       64 pacotes",
          "  ✓ app local         localhost:3000",
          "",
          `  Nota  ${String(scoreOf(EXAMPLE_ANALYSIS))}/100   ● Precisa de atenção`,
          "",
          "  GRAVE  Banco sem regra de acesso",
          "  GRAVE  Chave secreta no código do site",
          "  MÉDIO  Admin abre sem login",
          "",
          "  Como resolver:  leakd fix",
          "  Ver no painel:  leakd.com.br/meus-apps",
          "",
          "  O código não saiu do seu computador.",
        ].join("\n")}
      </pre>
    </section>
  );
}
