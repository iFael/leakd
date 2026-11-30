import { Button, TextField } from "@leakd/interface";
import type { ReactElement, SubmitEvent } from "react";

import styles from "./sign-in-screen.module.css";

interface EmailFormProps {
  readonly isSignUp: boolean;
  readonly submitLabel: string;
  readonly onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

/** Entrar ou criar conta com e-mail e senha. */
export function EmailForm({ isSignUp, submitLabel, onSubmit }: EmailFormProps): ReactElement {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {isSignUp && <TextField label="Seu nome" name="name" autoComplete="name" required />}
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="voce@email.com"
        required
      />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete={isSignUp ? "new-password" : "current-password"}
        required
      />
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
