import type { ReactElement } from "react";

/** Leva junto, escondida, a tela que a pessoa queria abrir antes de entrar. */
export function RequestedPathField({
  requestedPath,
}: {
  readonly requestedPath?: string | undefined;
}): ReactElement | null {
  return requestedPath === undefined ? null : (
    <input type="hidden" name="voltar" value={requestedPath} />
  );
}
