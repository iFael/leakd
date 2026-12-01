"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { CommandBox } from "@/shared/command-box/command-box";
import { ROUTES } from "@/shared/routes/routes";
import { SegmentedControl } from "@/shared/segmented-control/segmented-control";

import { OwnershipCheck } from "./ownership-check";
import { OWNERSHIP_METHODS } from "./ownership-methods";
import type { OwnershipMethod, OwnershipMethodId } from "./ownership-methods";

const [FIRST_METHOD] = OWNERSHIP_METHODS;

interface ProveOwnershipScreenProps {
  readonly appAddress: string;
}

/** Provar que o app é seu antes de testá-lo por fora. */
export function ProveOwnershipScreen({ appAddress }: ProveOwnershipScreenProps): ReactElement {
  const [methodId, setMethodId] = useState<OwnershipMethodId | undefined>(FIRST_METHOD?.id);
  const method = OWNERSHIP_METHODS.find((option) => option.id === methodId);

  return (
    <section className="flex w-full max-w-[720px] flex-col gap-4">
      <BackLink href={ROUTES.home} />
      <p className="text-small text-muted-foreground">{new URL(appAddress).host}</p>
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Mostre que o app é seu</h1>
      <p className="text-body-lg">
        A gente só testa apps de quem é dono. Escolha um dos jeitos abaixo. Leva um minuto e só
        precisa ser feito uma vez.
      </p>
      <SegmentedControl
        className="mt-4"
        label="Jeitos de provar"
        options={OWNERSHIP_METHODS}
        selectedId={methodId}
        onSelect={setMethodId}
      />
      {method && <MethodInstructions method={method} />}
      <OwnershipCheck />
    </section>
  );
}

function MethodInstructions({ method }: { readonly method: OwnershipMethod }): ReactElement {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6">
      <p className="leading-(--text-body-lg--line-height)">{method.instruction}</p>
      <CommandBox className="bg-background" text={method.textToCopy} description={method.label} />
      <p className="text-small text-muted-foreground">{method.tip}</p>
    </div>
  );
}
