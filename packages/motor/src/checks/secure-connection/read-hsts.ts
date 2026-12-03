// Tamanho limitado: o cabeçalho vem do app analisado.
const MAX_AGE = /(?:^|;)\s{0,8}max-age\s{0,8}=\s{0,8}"?(\d{1,12})"?/i;

/** O prazo, em segundos, do aviso para usar sempre a conexão segura (HSTS). */
export function readHstsMaxAge(header: string): number | undefined {
  const value = MAX_AGE.exec(header)?.[1];
  return value === undefined ? undefined : Number(value);
}
