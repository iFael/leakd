"use client";

import { Button, TextField } from "@leakd/interface";
import { useActionState, useState } from "react";
import type { ReactElement } from "react";

import { deleteAccount } from "./delete-account-action";
import { DELETE_CONFIRMATION_WORD, INITIAL_DELETE_ACCOUNT_STATE } from "./delete-account-state";

/** Excluir conta e dados: pede uma confirmação clara antes, porque não tem volta. */
export function DeleteAccount(): ReactElement {
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isConfirming) {
    return (
      <Button
        variant="link"
        className="text-status-danger"
        onClick={() => {
          setIsConfirming(true);
        }}
      >
        Excluir conta e dados
      </Button>
    );
  }
  return (
    <DeleteConfirmation
      onCancel={() => {
        setIsConfirming(false);
      }}
    />
  );
}

function DeleteConfirmation({ onCancel }: { readonly onCancel: () => void }): ReactElement {
  const [state, formAction, isPending] = useActionState(
    deleteAccount,
    INITIAL_DELETE_ACCOUNT_STATE,
  );

  return (
    <form
      action={formAction}
      aria-label="Confirmar exclusão da conta"
      className="flex w-full flex-col gap-4 rounded-lg border border-status-danger p-6"
    >
      <h2 className="text-h3 font-bold">Excluir conta e dados</h2>
      <p className="text-muted-foreground">
        Isso apaga a sua conta, os seus apps e todas as análises. Não tem como desfazer.
      </p>
      <TextField
        label={`Digite ${DELETE_CONFIRMATION_WORD} para confirmar`}
        name="confirmacao"
        autoComplete="off"
        errorMessage={state.errorMessage}
      />
      <div className="flex gap-3">
        <Button
          type="submit"
          variant="secondary"
          className="border-status-danger text-status-danger"
          disabled={isPending}
        >
          {isPending ? "Excluindo..." : "Excluir para sempre"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isPending}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
