"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import styles from "./copy-button.module.css";

type CopyState = "idle" | "copied" | "failed";

const LABELS: Readonly<Record<CopyState, string>> = {
  idle: "Copiar",
  copied: "Copiado",
  failed: "Não deu para copiar",
};

interface CopyButtonProps {
  readonly text: string;
  /** Diz o que está sendo copiado para quem usa leitor de tela. */
  readonly description: string;
}

/** Copia um texto para a área de transferência e avisa se deu certo. */
export function CopyButton({ text, description }: CopyButtonProps): ReactElement {
  const [state, setState] = useState<CopyState>("idle");

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`${LABELS[state]}: ${description}`}
      onClick={() => void copy()}
    >
      {LABELS[state]}
    </button>
  );
}
