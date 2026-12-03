"use client";

import { Progress } from "@leakd/interface";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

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

/** A bolinha de cada passo muda de cor: cinza esperando, azul rodando, verde pronto. */
const STEP_CLASSES = [
  "flex items-center gap-3 before:size-3 before:rounded-full before:bg-status-idle",
  "data-[state=waiting]:text-muted-foreground",
  "data-[state=running]:before:bg-status-scanning data-[state=done]:before:bg-status-secure",
].join(" ");

interface ScanningProgressProps {
  /** Na demonstração, avisa quando os passos acabam. Sem ele, a análise é de verdade e o
   * último passo fica rodando até o servidor terminar. */
  readonly onFinish?: () => void;
}

/** A análise em andamento, passo a passo. */
export function ScanningProgress({ onFinish }: ScanningProgressProps): ReactElement {
  const [completedSteps, setCompletedSteps] = useState(0);
  const lastStep = onFinish === undefined ? SCANNING_STEPS.length - 1 : SCANNING_STEPS.length;
  const isFinished = completedSteps >= lastStep;

  useEffect(() => {
    if (isFinished) {
      onFinish?.();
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
    <section className="flex flex-col gap-6" aria-live="polite">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Verificando seu app…</h1>
      <p className="text-body-lg text-muted-foreground">
        Isso leva alguns minutos. Nada é alterado no seu app durante o teste.
      </p>
      <Progress
        label="Andamento da análise"
        max={SCANNING_STEPS.length}
        value={completedSteps}
        valueText={`${String(completedSteps)} de ${String(SCANNING_STEPS.length)} passos`}
      />
      <ol className="flex flex-col gap-3">
        {SCANNING_STEPS.map((step, index) => (
          <li key={step} className={STEP_CLASSES} data-state={stepState(index, completedSteps)}>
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
