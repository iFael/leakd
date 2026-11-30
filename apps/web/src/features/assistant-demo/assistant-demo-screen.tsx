import { StatusIndicator } from "@leakd/interface";
import type { ReactElement } from "react";

import { EXAMPLE_ANALYSIS } from "@/features/analysis/example-analysis";
import { scoreOf, sortBySeverity } from "@/features/analysis/describe-analysis";
import { TERMINAL_COMMAND } from "@/features/home/assistants";

import styles from "./assistant-demo-screen.module.css";

/** Nota de exemplo depois que o assistente corrige tudo. */
const SCORE_AFTER_FIXES = 94;

/** Mostra como o Leakd aparece dentro do assistente de IA e no terminal (chega na Etapa 8). */
export function AssistantDemoScreen(): ReactElement {
  return (
    <div className={styles.screen}>
      <header>
        <h1 className={styles.title}>Sem sair de onde você cria.</h1>
        <p className={styles.lead}>
          Peça no chat do seu assistente ou rode no terminal. O resultado também aparece em Meus
          apps.
        </p>
      </header>
      <div className={styles.examples}>
        <ChatExample />
        <TerminalExample />
      </div>
    </div>
  );
}

function ChatExample(): ReactElement {
  const findings = sortBySeverity(EXAMPLE_ANALYSIS.findings);
  return (
    <section className={styles.window} aria-labelledby="exemplo-assistente">
      <h2 id="exemplo-assistente" className={styles.windowTitle}>
        No assistente de IA
      </h2>
      <div className={styles.chat}>
        <p className={styles.userMessage}>verifica a segurança do meu app com o Leakd</p>
        <p className={styles.toolCall}>usando Leakd · verificar_app</p>
        <div className={styles.assistantMessage}>
          <p>
            Nota <strong>{scoreOf(EXAMPLE_ANALYSIS)} de 100</strong>. O Leakd encontrou{" "}
            {findings.length} problemas:
          </p>
          <ul className={styles.findingList}>
            {findings.map((finding) => (
              <li key={finding.id}>{finding.title}</li>
            ))}
          </ul>
          <p>Quer que eu corrija os três?</p>
        </div>
        <p className={styles.userMessage}>pode corrigir</p>
        <p className={styles.toolCall}>editou 3 arquivos · usando Leakd · verificar_app</p>
        <div className={styles.assistantMessage}>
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
    <section className={styles.window} aria-labelledby="exemplo-terminal">
      <h2 id="exemplo-terminal" className={styles.windowTitle}>
        No terminal
      </h2>
      <pre className={styles.terminal}>
        {[
          `~/meu-app $ ${TERMINAL_COMMAND}`,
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
