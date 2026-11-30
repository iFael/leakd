"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { CopyButton } from "@/shared/copy-button/copy-button";
import { ROUTES } from "@/shared/routes/routes";

import { OwnershipCheck } from "./ownership-check";
import { OWNERSHIP_METHODS } from "./ownership-methods";
import type { OwnershipMethod } from "./ownership-methods";
import styles from "./prove-ownership-screen.module.css";

const [FIRST_METHOD] = OWNERSHIP_METHODS;

interface ProveOwnershipScreenProps {
  readonly appAddress: string;
}

/** Provar que o app é seu antes de testá-lo por fora. */
export function ProveOwnershipScreen({ appAddress }: ProveOwnershipScreenProps): ReactElement {
  const [method, setMethod] = useState<OwnershipMethod | undefined>(FIRST_METHOD);

  return (
    <section className={styles.screen}>
      <Link className={styles.backLink} href={ROUTES.home}>
        ← Voltar
      </Link>
      <p className={styles.muted}>{new URL(appAddress).host}</p>
      <h1 className={styles.title}>Mostre que o app é seu</h1>
      <p className={styles.lead}>
        A gente só testa apps de quem é dono. Escolha um dos jeitos abaixo. Leva um minuto e só
        precisa ser feito uma vez.
      </p>
      <div className={styles.tabs} role="group" aria-label="Jeitos de provar">
        {OWNERSHIP_METHODS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={styles.tab}
            aria-pressed={option.id === method?.id}
            onClick={() => {
              setMethod(option);
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      {method && <MethodInstructions method={method} />}
      <OwnershipCheck />
    </section>
  );
}

function MethodInstructions({ method }: { readonly method: OwnershipMethod }): ReactElement {
  return (
    <div className={styles.instructions}>
      <p className={styles.instruction}>{method.instruction}</p>
      <div className={styles.command}>
        <code className={styles.commandText}>{method.textToCopy}</code>
        <CopyButton text={method.textToCopy} description={method.label} />
      </div>
      <p className={styles.muted}>{method.tip}</p>
    </div>
  );
}
