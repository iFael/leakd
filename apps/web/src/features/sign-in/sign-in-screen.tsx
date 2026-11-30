"use client";

import { Button } from "@leakd/interface";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactElement, SubmitEvent } from "react";

import { EmailForm } from "./email-form";
import styles from "./sign-in-screen.module.css";
import { SIGN_IN_MODES, otherMode } from "./sign-in-modes";
import type { SignInMode } from "./sign-in-modes";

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
    <section className={styles.screen}>
      <h1 className={styles.title}>{texts.title}</h1>
      <p className={styles.subtitle}>{texts.subtitle}</p>
      <ProviderButtons onContinue={continueToApp} />
      <p className={styles.divider}>ou com e-mail</p>
      <EmailForm
        isSignUp={mode === "signUp"}
        submitLabel={texts.submitLabel}
        onSubmit={handleSubmit}
      />
      <p className={styles.switch}>
        {texts.switchQuestion}{" "}
        <button
          type="button"
          className={styles.textButton}
          onClick={() => {
            setMode(otherMode(mode));
          }}
        >
          {texts.switchLabel}
        </button>
      </p>
      <p className={styles.terms}>
        Ao continuar, você concorda com os Termos de uso e a Política de privacidade.
      </p>
    </section>
  );
}

function ProviderButtons({ onContinue }: { readonly onContinue: () => void }): ReactElement {
  return (
    <div className={styles.providers}>
      <Button variant="secondary" onClick={onContinue}>
        Continuar com Google
      </Button>
      <Button variant="secondary" onClick={onContinue}>
        Continuar com GitHub
      </Button>
    </div>
  );
}
