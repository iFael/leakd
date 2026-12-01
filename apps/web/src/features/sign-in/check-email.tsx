"use client";

import { Button } from "@leakd/interface";
import { useActionState } from "react";
import type { ReactElement } from "react";

import { CaptchaField } from "./captcha-field";
import { sendSignInLink } from "./sign-in-actions";
import { RequestedPathField } from "./requested-path-field";
import type { SignInState } from "./sign-in-state";

interface CheckEmailProps {
  readonly email: string;
  readonly requestedPath?: string | undefined;
  readonly onUseOtherEmail: () => void;
}

/** Depois de pedir o link: avisa para abrir o e-mail e deixa reenviar. */
export function CheckEmail({
  email,
  requestedPath,
  onUseOtherEmail,
}: CheckEmailProps): ReactElement {
  const sentState: SignInState = { step: "checkEmail", email };
  const [state, resendAction, isPending] = useActionState(sendSignInLink, sentState);
  const resendError = state.step === "askEmail" ? state.errorMessage : undefined;

  return (
    <section className="flex w-full max-w-[360px] flex-col items-center gap-5 text-center">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Confira seu e-mail</h1>
      <p className="text-muted-foreground">
        Mandamos um botão de entrar para <strong className="text-foreground">{email}</strong>. Abra
        o e-mail para continuar.
      </p>
      <form action={resendAction} className="flex w-full flex-col gap-2">
        <input type="hidden" name="email" value={email} />
        <RequestedPathField requestedPath={requestedPath} />
        <CaptchaField resetSignal={state} />
        <Button type="submit" variant="secondary" disabled={isPending}>
          {isPending ? "Enviando..." : "Reenviar e-mail"}
        </Button>
        {resendError !== undefined && (
          <p className="text-small text-status-danger" role="alert">
            {resendError}
          </p>
        )}
      </form>
      <Button variant="link" onClick={onUseOtherEmail}>
        Usar outro e-mail
      </Button>
    </section>
  );
}
