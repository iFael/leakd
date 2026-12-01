"use client";

import { Button, FOCUS_RING, Progress, cn } from "@leakd/interface";
import { useState } from "react";
import type { ReactElement } from "react";

import { finishWelcome, skipWelcome } from "./welcome-actions";
import { WELCOME_STEPS } from "./welcome-steps";

const LAST_STEP_INDEX = WELCOME_STEPS.length - 1;

interface WelcomeScreenProps {
  /** Para onde a pessoa ia antes das boas-vindas. "Pular" leva para lá. */
  readonly destination: string;
}

/** Boas-vindas: três passos curtos explicando como o Leakd funciona. Só no primeiro acesso. */
export function WelcomeScreen({ destination }: WelcomeScreenProps): ReactElement {
  const [stepIndex, setStepIndex] = useState(0);
  const step = WELCOME_STEPS[stepIndex];

  return (
    <section className="flex w-full max-w-[560px] flex-col gap-4" aria-live="polite">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-muted-foreground">Olá! Boas-vindas ao Leakd.</p>
        <form action={skipWelcome}>
          <input type="hidden" name="voltar" value={destination} />
          <button
            type="submit"
            className={cn("rounded-sm text-muted-foreground hover:text-foreground", FOCUS_RING)}
          >
            Pular
          </button>
        </form>
      </div>
      <Progress
        className="h-1"
        tone="foreground"
        label="Boas-vindas"
        max={WELCOME_STEPS.length}
        value={stepIndex + 1}
        valueText={`Passo ${String(stepIndex + 1)} de ${String(WELCOME_STEPS.length)}`}
      />
      <p className="font-mono text-small text-muted-foreground">
        {stepIndex + 1} de {WELCOME_STEPS.length}
      </p>
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">{step?.title}</h1>
      <p className="text-body-lg">{step?.text}</p>
      <WelcomeActions stepIndex={stepIndex} onChangeStep={setStepIndex} />
    </section>
  );
}

interface WelcomeActionsProps {
  readonly stepIndex: number;
  readonly onChangeStep: (stepIndex: number) => void;
}

function WelcomeActions({ stepIndex, onChangeStep }: WelcomeActionsProps): ReactElement {
  return (
    <div className="mt-4 flex gap-3">
      {stepIndex < LAST_STEP_INDEX ? (
        <Button
          onClick={() => {
            onChangeStep(stepIndex + 1);
          }}
        >
          Próximo
        </Button>
      ) : (
        <form action={finishWelcome}>
          <Button type="submit">Verificar meu primeiro app</Button>
        </form>
      )}
      {stepIndex > 0 && (
        <Button
          variant="secondary"
          onClick={() => {
            onChangeStep(stepIndex - 1);
          }}
        >
          Voltar
        </Button>
      )}
    </div>
  );
}
