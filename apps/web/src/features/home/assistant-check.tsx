"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { CopyButton } from "@/shared/copy-button/copy-button";
import { ROUTES } from "@/shared/routes/routes";

import { AssistantSetup } from "./assistant-setup";
import { TERMINAL_COMMAND } from "./assistants";
import styles from "./home-screen.module.css";

type AssistantMode = "assistant" | "terminal";

/** Caminho 3: verificar de dentro do assistente de IA ou do terminal. */
export function AssistantCheck(): ReactElement {
  const [mode, setMode] = useState<AssistantMode>("assistant");

  return (
    <div className={styles.assistantCheck}>
      <div className={styles.modeSwitch} role="group" aria-label="Onde você quer usar o Leakd">
        <ModeButton
          isActive={mode === "assistant"}
          onClick={() => {
            setMode("assistant");
          }}
        >
          No assistente de IA
        </ModeButton>
        <ModeButton
          isActive={mode === "terminal"}
          onClick={() => {
            setMode("terminal");
          }}
        >
          No terminal
        </ModeButton>
      </div>
      {mode === "assistant" ? <AssistantSetup /> : <TerminalSetup />}
    </div>
  );
}

interface ModeButtonProps {
  readonly isActive: boolean;
  readonly onClick: () => void;
  readonly children: string;
}

function ModeButton({ isActive, onClick, children }: ModeButtonProps): ReactElement {
  return (
    <button type="button" className={styles.modeButton} aria-pressed={isActive} onClick={onClick}>
      {children}
    </button>
  );
}

function TerminalSetup(): ReactElement {
  return (
    <div className={styles.setup}>
      <p className={styles.hint}>
        Para quem prefere o terminal. A análise roda no seu computador e o código não sai dele. Só o
        resultado vem para cá.
      </p>
      <div className={styles.command}>
        <code className={styles.commandText}>$ {TERMINAL_COMMAND}</code>
        <CopyButton text={TERMINAL_COMMAND} description="o comando do terminal" />
      </div>
      <p className={styles.hint}>
        Rode dentro da pasta do projeto. Precisa do Node instalado. Se o app estiver rodando no seu
        computador, ele é testado também.
      </p>
      <Link className={styles.link} href={ROUTES.assistant}>
        Ver um exemplo do resultado →
      </Link>
    </div>
  );
}
