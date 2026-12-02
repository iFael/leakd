import { isIP } from "node:net";

import type { Result } from "@leakd/motor";
import { fail, succeed } from "@leakd/motor";

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/** Só as portas padrão da web: impede usar o Leakd para sondar outros serviços. */
const STANDARD_WEB_PORTS = new Set(["", "80", "443"]);

export function isStandardWebPort(port: string): boolean {
  return STANDARD_WEB_PORTS.has(port);
}

/** Nomes que nunca são da internet pública, mesmo que alguém configure o DNS para isso. */
const INTERNAL_NAME_SUFFIXES = [
  "localhost",
  ".local",
  ".internal",
  ".intranet",
  ".lan",
  ".home.arpa",
];

const MAXIMUM_URL_LENGTH = 2048;

/**
 * Confere um endereço antes de qualquer pedido: só http ou https, porta padrão,
 * sem usuário e senha embutidos e sem nome interno. A falha vem com "invalid-address".
 */
export function parseTargetUrl(
  address: string,
  isPortAllowed: (port: string) => boolean = isStandardWebPort,
): Result<URL> {
  if (address.length > MAXIMUM_URL_LENGTH || !URL.canParse(address)) {
    return fail("invalid-address");
  }
  const url = new URL(address);
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");

  const isAllowed =
    ALLOWED_PROTOCOLS.has(url.protocol) &&
    isPortAllowed(url.port) &&
    url.username === "" &&
    url.password === "" &&
    hostname !== "" &&
    !isInternalName(hostname);

  return isAllowed ? succeed(url) : fail("invalid-address");
}

function isInternalName(hostname: string): boolean {
  // Um nome sem ponto (ex.: "servidor") só existe dentro de uma rede privada.
  const isBareName = !hostname.includes(".") && isIP(hostname.replace(/^\[|\]$/g, "")) === 0;
  return (
    isBareName ||
    INTERNAL_NAME_SUFFIXES.some(
      (suffix) => hostname === suffix.replace(/^\./, "") || hostname.endsWith(suffix),
    )
  );
}
