"use client";

import { Button } from "@leakd/interface";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { EmailForm } from "./email-form";
import { SIGN_IN_MODES, otherMode } from "./sign-in-modes";
import type { SignInMode } from "./sign-in-modes";

/** Linha fina dos dois lados do texto "ou com e-mail". */
const DIVIDER_CLASSES = [
  "flex items-center gap-3 text-small text-muted-foreground",
  "before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
].join(" ");

/** Entrar ou criar conta. Nada é enviado ainda: o login de verdade chega na Etapa 3. */
export function SignInScreen(): ReactElement {
  const router = useRouter();
  const [mode, setMode] = useState<SignInMode>("signIn");
  const texts = SIGN_IN_MODES[mode];

  function continueToApp(): void {
    router.push(texts.nextRoute);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    continueToApp();
  }

  return (
    <section className="flex w-full max-w-[400px] flex-col gap-4">
      <h1 className="text-center text-h1 font-extrabold tracking-[-0.02em]">{texts.title}</h1>
      <p className="text-center text-muted-foreground">{texts.subtitle}</p>
      <ProviderButtons onContinue={continueToApp} />
      <p className={DIVIDER_CLASSES}>ou com e-mail</p>
      <EmailForm
        isSignUp={mode === "signUp"}
        submitLabel={texts.submitLabel}
        onSubmit={handleSubmit}
      />
      <p className="text-center text-muted-foreground">
        {texts.switchQuestion}{" "}
        <Button
          variant="link"
          onClick={() => {
            setMode(otherMode(mode));
          }}
        >
          {texts.switchLabel}
        </Button>
      </p>
      <p className="text-center text-small text-muted-foreground">
        Ao continuar, você concorda com os Termos de uso e a Política de privacidade.
      </p>
    </section>
  );
}

function ProviderButtons({ onContinue }: { readonly onContinue: () => void }): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <Button variant="secondary" onClick={onContinue}>
        Continuar com Google
      </Button>
      <Button variant="secondary" onClick={onContinue}>
        Continuar com GitHub
      </Button>
    </div>
  );
}
