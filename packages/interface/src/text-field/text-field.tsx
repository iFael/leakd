import { useId } from "react";
import type { InputHTMLAttributes, ReactElement } from "react";

import styles from "./text-field.module.css";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  /** Rótulo visível. Obrigatório: todo campo precisa de rótulo (acessibilidade). */
  readonly label: string;
  /** Mensagem de erro em português simples. Quando existe, o campo fica marcado como inválido. */
  readonly errorMessage?: string;
}

export function TextField({ label, errorMessage, ...inputProps }: TextFieldProps): ReactElement {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hasError = errorMessage !== undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={styles.input}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        {...inputProps}
      />
      {hasError && (
        <p id={errorId} className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
