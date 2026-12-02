import { isIP } from "node:net";

import { isInternalName } from "../address/internal-name";

const MAXIMUM_NAME_LENGTH = 253;

/** Uma parte do nome: letras, números, hífen e sublinhado (como em _dmarc), até 63 caracteres. */
const NAME_LABEL = /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/;

/** Confere e padroniza um nome antes de consultar o DNS. Devolve undefined se não servir. */
export function normalizeDnsName(name: string): string | undefined {
  const normalized = name.trim().toLowerCase().replace(/\.$/, "");
  const isValid =
    normalized.length > 0 &&
    normalized.length <= MAXIMUM_NAME_LENGTH &&
    isIP(normalized) === 0 &&
    normalized.split(".").every((label) => NAME_LABEL.test(label)) &&
    !isInternalName(normalized);
  return isValid ? normalized : undefined;
}
