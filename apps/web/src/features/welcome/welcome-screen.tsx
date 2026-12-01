"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import styles from "./welcome-screen.module.css";
import { WELCOME_STEPS } from "./welcome-steps";

const LAST_STEP_INDEX = WELCOME_STEPS.length - 1;

/** Boas-vindas: três passos curtos explicando como o Leakd funciona. */
export function WelcomeScreen(): ReactElement {
  const [stepIndex, setStepIndex] = useState(0);
  const step = WELCOME_STEPS[stepIndex];

  return (
    <section className={styles.screen} aria-live="polite">
      <div className={styles.topRow}>
        <p className={styles.greeting}>Olá! Boas-vindas ao Leakd.</p>
        <Link className={styles.skipLink} href={ROUTES.home}>
          Pular
        </Link>
      </div>
      <progress className={styles.progress} max={WELCOME_STEPS.length} value={stepIndex + 1}>
        Passo {stepIndex + 1} de {WELCOME_STEPS.length}
      </progress>
      <p className={styles.stepCount}>
        {stepIndex + 1} de {WELCOME_STEPS.length}
      </p>
      <h1 className={styles.title}>{step?.title}</h1>
      <p className={styles.text}>{step?.text}</p>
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
    <div className={styles.actions}>
      {stepIndex < LAST_STEP_INDEX ? (
        <Button
          onClick={() => {
            onChangeStep(stepIndex + 1);
          }}
        >
          Próximo
        </Button>
      ) : (
        <Link className={styles.primaryLink} href={ROUTES.home}>
          Verificar meu primeiro app
        </Link>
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
