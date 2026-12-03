"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { CommandBox } from "@/shared/command-box/command-box";
import { ROUTES } from "@/shared/routes/routes";
import { SegmentedControl } from "@/shared/segmented-control/segmented-control";

import type { AppToProve } from "./load-app-to-prove";
import { OwnershipCheck } from "./ownership-check";
import { ownershipMethods } from "./ownership-methods";
import type { OwnershipMethod, OwnershipMethodId } from "./ownership-methods";

interface ProveOwnershipScreenProps {
  readonly app: AppToProve;
}

/** Provar que o app é seu antes de testá-lo por fora. */
export function ProveOwnershipScreen({ app }: ProveOwnershipScreenProps): ReactElement {
  const { host, hostname } = new URL(app.address);
  const methods = ownershipMethods(app.token, hostname);
  const [methodId, setMethodId] = useState<OwnershipMethodId | undefined>(methods[0]?.id);
  const method = methods.find((option) => option.id === methodId);

  return (
    <section className="flex w-full max-w-[720px] flex-col gap-4">
      <BackLink href={ROUTES.home} />
      <p className="text-small text-muted-foreground">{host}</p>
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Mostre que o app é seu</h1>
      <p className="text-body-lg">
        A gente só testa apps de quem é dono. Escolha um dos jeitos abaixo. Leva um minuto e só
        precisa ser feito uma vez.
      </p>
      <SegmentedControl
        className="mt-4"
        label="Jeitos de provar"
        options={methods}
        selectedId={methodId}
        onSelect={setMethodId}
      />
      {method && <MethodInstructions method={method} />}
      <OwnershipCheck appId={app.id} isProven={app.isProven} proofMethod={method?.proofMethod} />
    </section>
  );
}

function MethodInstructions({ method }: { readonly method: OwnershipMethod }): ReactElement {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6">
      <p className="leading-(--text-body-lg--line-height)">{method.instruction}</p>
      {method.textToCopy !== undefined && (
        <CommandBox className="bg-background" text={method.textToCopy} description={method.label} />
      )}
      {method.action !== undefined && (
        <Button asChild className="self-start">
          <Link href={method.action.href}>{method.action.label}</Link>
        </Button>
      )}
      <p className="text-small text-muted-foreground">{method.tip}</p>
    </div>
  );
}
