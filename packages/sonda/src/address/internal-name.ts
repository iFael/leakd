import { isIP } from "node:net";

/** Nomes que nunca são da internet pública, mesmo que alguém configure o DNS para isso. */
const INTERNAL_NAME_SUFFIXES = [
  "localhost",
  ".local",
  ".internal",
  ".intranet",
  ".lan",
  ".home.arpa",
];

/** Diz se o nome só existe dentro de uma rede privada. Espera o nome em minúsculas e sem ponto final. */
export function isInternalName(hostname: string): boolean {
  // Um nome sem ponto (ex.: "servidor") só existe dentro de uma rede privada.
  const isBareName = !hostname.includes(".") && isIP(hostname.replace(/^\[|\]$/g, "")) === 0;
  return (
    isBareName ||
    INTERNAL_NAME_SUFFIXES.some(
      (suffix) => hostname === suffix.replace(/^\./, "") || hostname.endsWith(suffix),
    )
  );
}
