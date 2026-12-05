"use client";

import { Button, TextField } from "@leakd/interface";
import { useState, useTransition } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { startOwnershipProof } from "@/features/prove-ownership/prove-ownership-actions";
import { START_PROOF_ERRORS } from "@/features/prove-ownership/start-proof-state";
import { normalizeAppAddress } from "@/shared/app-address/app-address";

/** Desce o botão até a altura do campo: a linha do rótulo (18px) mais o espaço abaixo dele (8px). */
const ALIGN_WITH_INPUT = "self-start sm:mt-6.5";

/** Caminho 1: colar o link do app que já está no ar. */
export function LinkCheck(): ReactElement {
  const [typedAddress, setTypedAddress] = useState("");
  const { errorMessage, isSaving, start } = useStartProof();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    start(typedAddress);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start [&>:first-child]:w-full [&>:first-child]:min-w-0 sm:[&>:first-child]:flex-1">
        <TextField
          label="Endereço do seu app"
          name="address"
          inputMode="url"
          autoComplete="url"
          placeholder="meuapp.com.br"
          value={typedAddress}
          onChange={(event) => {
            setTypedAddress(event.target.value);
          }}
          {...(errorMessage !== undefined && { errorMessage })}
        />
        <Button type="submit" className={ALIGN_WITH_INPUT} disabled={isSaving}>
          {isSaving ? "Abrindo…" : "Verificar"}
        </Button>
      </div>
      <p className="text-small text-muted-foreground">
        Testamos por fora, do jeito que um invasor veria. Antes, pedimos uma prova rápida de que o
        app é seu.
      </p>
    </form>
  );
}

/** Guarda o app na conta e segue para a prova; só volta aqui se der errado. */
function useStartProof(): {
  readonly errorMessage: string | undefined;
  readonly isSaving: boolean;
  readonly start: (typedAddress: string) => void;
} {
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [isSaving, startSaving] = useTransition();

  function start(typedAddress: string): void {
    const address = normalizeAppAddress(typedAddress);
    if (address === undefined) {
      setErrorMessage(START_PROOF_ERRORS.invalidAddress);
      return;
    }
    setErrorMessage(undefined);
    startSaving(async () => {
      setErrorMessage((await startOwnershipProof(address)).errorMessage);
    });
  }

  return { errorMessage, isSaving, start };
}
