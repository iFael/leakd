"use client";

import { Button, TextField } from "@leakd/interface";
import { useActionState, useState } from "react";
import type { ReactElement } from "react";

import { CaptchaField } from "./captcha-field";
import { CheckEmail } from "./check-email";
import { ProviderButtons } from "./provider-buttons";
import { RequestedPathField } from "./requested-path-field";
import { sendSignInLink } from "./sign-in-actions";
import { INITIAL_SIGN_IN_STATE } from "./sign-in-state";

/** Linha fina dos dois lados do "ou". */
const DIVIDER_CLASSES = [
  "flex items-center gap-3 text-small text-muted-foreground",
  "before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
].join(" ");

interface SignInScreenProps {
  /** A tela que a pessoa queria abrir antes de entrar, se havia uma. */
  readonly requestedPath?: string | undefined;
  /** Aviso no topo, como "Sua conta foi excluída". */
  readonly notice?: string | undefined;
}

/** Entrar (ou criar a conta no primeiro acesso), sem senha: pelo botão no e-mail, pelo GitHub ou pelo Google. */
export function SignInScreen({ requestedPath, notice }: SignInScreenProps): ReactElement {
  // Trocar a chave recomeça o formulário do zero ("Usar outro e-mail").
  const [attempt, setAttempt] = useState(0);
  return (
    <SignInFlow
      key={attempt}
      requestedPath={requestedPath}
      notice={notice}
      onRestart={() => {
        setAttempt((value) => value + 1);
      }}
    />
  );
}

interface SignInFlowProps extends SignInScreenProps {
  readonly onRestart: () => void;
}

function SignInFlow({ requestedPath, notice, onRestart }: SignInFlowProps): ReactElement {
  const [state, formAction, isPending] = useActionState(sendSignInLink, INITIAL_SIGN_IN_STATE);

  if (state.step === "checkEmail") {
    return (
      <CheckEmail email={state.email} requestedPath={requestedPath} onUseOtherEmail={onRestart} />
    );
  }

  return (
    <section className="flex w-full max-w-[360px] flex-col gap-5 text-center">
      {notice !== undefined && (
        <p role="status" className="rounded-md border border-border px-4 py-3 text-small">
          {notice}
        </p>
      )}
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Entrar no Leakd</h1>
      <EmailStep
        action={formAction}
        isPending={isPending}
        errorMessage={state.errorMessage}
        typedEmail={state.email}
        resetSignal={state}
        requestedPath={requestedPath}
      />
      <p className={DIVIDER_CLASSES}>ou</p>
      <ProviderButtons requestedPath={requestedPath} />
    </section>
  );
}

interface EmailStepProps extends SignInScreenProps {
  readonly action: (formData: FormData) => void;
  readonly isPending: boolean;
  readonly errorMessage: string | undefined;
  /** O e-mail já digitado, para não sumir do campo quando aparece um erro. */
  readonly typedEmail: string | undefined;
  /** Muda a cada envio, para o anti-robô gerar uma resposta nova. */
  readonly resetSignal: unknown;
}

/** O campo de e-mail e o botão Continuar. */
function EmailStep({
  action,
  isPending,
  errorMessage,
  typedEmail,
  resetSignal,
  requestedPath,
}: EmailStepProps): ReactElement {
  return (
    <form action={action} className="flex flex-col gap-3 text-left">
      <RequestedPathField requestedPath={requestedPath} />
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="voce@email.com"
        defaultValue={typedEmail}
        errorMessage={errorMessage}
        required
      />
      <CaptchaField resetSignal={resetSignal} />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Enviando..." : "Continuar"}
      </Button>
    </form>
  );
}
