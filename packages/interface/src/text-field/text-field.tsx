import { useId } from "react";
import type { InputHTMLAttributes, ReactElement } from "react";
import { Input } from "../input/input";
import { Label } from "../label/label";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  /** Rótulo visível. Obrigatório: todo campo precisa de rótulo (acessibilidade). */
  readonly label: string;
  /** Mensagem de erro em português simples. Quando existe, o campo fica marcado como inválido. */
  readonly errorMessage?: string | undefined;
}

/** Campo completo: rótulo, campo e mensagem de erro, já ligados para leitores de tela. */
export function TextField({ label, errorMessage, ...inputProps }: TextFieldProps): ReactElement {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hasError = errorMessage !== undefined;

  return (
    <div className="flex flex-col gap-2 font-sans">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        {...inputProps}
      />
      {hasError && (
        <p id={errorId} className="text-small text-status-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
