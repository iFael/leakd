"use client";

import { MAXIMUM_NAME_LENGTH } from "@leakd/dados";
import { Button, Card, TextField } from "@leakd/interface";
import { useActionState } from "react";
import type { ReactElement } from "react";

import { saveAccountName } from "./account-actions";
import { INITIAL_ACCOUNT_NAME_STATE } from "./account-name-state";
import type { AccountNameState } from "./account-name-state";

interface AccountSettingsProps {
  readonly name: string;
  readonly email: string;
}

function shownName(state: AccountNameState, savedName: string): string {
  return state.outcome === "idle" ? savedName : state.name;
}

/** Nome (dá para mudar) e e-mail do login (só para ver). */
export function AccountSettings({ name, email }: AccountSettingsProps): ReactElement {
  const [state, formAction, isPending] = useActionState(
    saveAccountName,
    INITIAL_ACCOUNT_NAME_STATE,
  );

  return (
    <Card title="Conta">
      <form action={formAction} className="flex flex-col gap-4">
        <TextField
          key={shownName(state, name)}
          label="Nome"
          name="nome"
          defaultValue={shownName(state, name)}
          maxLength={MAXIMUM_NAME_LENGTH}
          autoComplete="name"
          errorMessage={state.outcome === "failed" ? state.errorMessage : undefined}
        />
        <TextField label="E-mail" type="email" value={email} readOnly autoComplete="email" />
        <div className="flex items-center gap-4">
          <Button type="submit" variant="secondary" disabled={isPending}>
            {isPending ? "Salvando..." : "Salvar nome"}
          </Button>
          <p aria-live="polite" className="text-small text-muted-foreground">
            {state.outcome === "saved" ? "Nome salvo." : ""}
          </p>
        </div>
      </form>
    </Card>
  );
}
