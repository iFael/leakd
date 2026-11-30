"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import styles from "./analysis-screen.module.css";

export const SCANNING_STEPS = [
  "Abrindo o app como um visitante qualquer",
  "Procurando chaves e senhas expostas",
  "Testando o banco de dados sem login",
  "Testando áreas de administrador",
  "Conferindo bibliotecas e configurações",
  "Calculando a nota",
] as const;

/** Tempo de cada passo na demonstração. Na Etapa 4 o andamento vem do motor de verdade. */
export const STEP_DURATION_IN_MS = 900;

interface ScanningProgressProps {
  readonly onFinish: () => void;
}

/** A análise em andamento, passo a passo. Avisa quando termina. */
export function ScanningProgress({ onFinish }: ScanningProgressProps): ReactElement {
  const [completedSteps, setCompletedSteps] = useState(0);
  const isFinished = completedSteps >= SCANNING_STEPS.length;

  useEffect(() => {
    if (isFinished) {
      onFinish();
      return;
    }
    const timer = setTimeout(() => {
      setCompletedSteps((steps) => steps + 1);
    }, STEP_DURATION_IN_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [completedSteps, isFinished, onFinish]);

  return (
    <section className={styles.scanning} aria-live="polite">
      <h1 className={styles.title}>Verificando seu app…</h1>
      <p className={styles.lead}>
        Isso leva alguns minutos. Nada é alterado no seu app durante o teste.
      </p>
      <progress className={styles.progress} max={SCANNING_STEPS.length} value={completedSteps}>
        {completedSteps} de {SCANNING_STEPS.length} passos
      </progress>
      <ol className={styles.steps}>
        {SCANNING_STEPS.map((step, index) => (
          <li key={step} data-state={stepState(index, completedSteps)}>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}

function stepState(index: number, completedSteps: number): "done" | "running" | "waiting" {
  if (index < completedSteps) {
    return "done";
  }
  return index === completedSteps ? "running" : "waiting";
}
