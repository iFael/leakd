/**
 * Resultado tipado: o motor devolve sucesso ou falha com motivo,
 * em vez de lançar erros soltos (padrões de código, seção 6).
 */
export type Result<Value> =
  | { readonly isSuccess: true; readonly value: Value }
  | { readonly isSuccess: false; readonly reason: string };

export function succeed<Value>(value: Value): Result<Value> {
  return { isSuccess: true, value };
}

export function fail<Value>(reason: string): Result<Value> {
  return { isSuccess: false, reason };
}
