"use client";

import { Button, TextField } from "@leakd/interface";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { normalizeAppAddress } from "@/shared/app-address/app-address";
import { proveOwnershipPath } from "@/shared/routes/routes";

import styles from "./home-screen.module.css";

const INVALID_ADDRESS_MESSAGE = "Digite o endereço do seu app, como meuapp.com.br.";

/** Caminho 1: colar o link do app que já está no ar. */
export function LinkCheck(): ReactElement {
  const router = useRouter();
  const [typedAddress, setTypedAddress] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const address = normalizeAppAddress(typedAddress);
    if (address === undefined) {
      setIsInvalid(true);
      return;
    }
    setIsInvalid(false);
    router.push(proveOwnershipPath(address));
  }

  return (
    <form className={styles.linkForm} onSubmit={handleSubmit} noValidate>
      <div className={styles.linkRow}>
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
          {...(isInvalid && { errorMessage: INVALID_ADDRESS_MESSAGE })}
        />
        <Button type="submit">Verificar</Button>
      </div>
      <p className={styles.hint}>
        Testamos por fora, do jeito que um invasor veria. Antes, pedimos uma prova rápida de que o
        app é seu.
      </p>
    </form>
  );
}
