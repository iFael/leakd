"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { CopyButton } from "@/shared/copy-button/copy-button";
import { ROUTES } from "@/shared/routes/routes";

import { ASSISTANTS } from "./assistants";
import type { Assistant } from "./assistants";
import styles from "./home-screen.module.css";

const [DEFAULT_ASSISTANT] = ASSISTANTS;

/** Passo a passo para ligar o Leakd ao assistente de IA escolhido. */
export function AssistantSetup(): ReactElement {
  const [selected, setSelected] = useState<Assistant | undefined>(DEFAULT_ASSISTANT);

  return (
    <div className={styles.setup}>
      <h2 className={styles.panelTitle}>Qual você usa?</h2>
      <div className={styles.assistants} role="group" aria-label="Assistentes de IA">
        {ASSISTANTS.map((assistant) => (
          <button
            key={assistant.id}
            type="button"
            className={styles.assistant}
            aria-pressed={assistant.id === selected?.id}
            onClick={() => {
              setSelected(assistant);
            }}
          >
            {assistant.name}
          </button>
        ))}
      </div>
      {selected && <AssistantSteps assistant={selected} />}
      <Link className={styles.link} href={ROUTES.assistant}>
        Ver como fica no assistente →
      </Link>
    </div>
  );
}

function AssistantSteps({ assistant }: { readonly assistant: Assistant }): ReactElement {
  return (
    <ol className={styles.steps}>
      <li>
        {assistant.firstStep}
        {assistant.textToCopy && (
          <div className={styles.command}>
            <code className={styles.commandText}>{assistant.textToCopy}</code>
            <CopyButton
              text={assistant.textToCopy}
              description={`o comando do ${assistant.name}`}
            />
          </div>
        )}
        {assistant.oneClickLabel && (
          <Button variant="secondary" disabled>
            {assistant.oneClickLabel} (em breve)
          </Button>
        )}
      </li>
      <li>Entre na sua conta do Leakd quando o navegador abrir.</li>
      <li>
        No chat, escreva:{" "}
        <q className={styles.prompt}>verifica a segurança do meu app com o Leakd</q>
      </li>
    </ol>
  );
}
