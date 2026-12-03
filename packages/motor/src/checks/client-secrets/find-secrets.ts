import type { SecretFormat } from "./secret-catalog";
import { SECRET_CATALOG } from "./secret-catalog";
import { findTokenRoles } from "./decode-token-role";

/** Uma chave secreta achada num texto. */
export interface FoundSecret {
  readonly format: SecretFormat;
  readonly secret: string;
}

/** O papel que dá acesso total ao banco do Supabase, ignorando as regras de acesso. */
const SUPABASE_FULL_ACCESS_ROLE = "service_role";

const SUPABASE_FULL_ACCESS_TOKEN: SecretFormat = {
  name: "Supabase (service_role)",
  kind: "database",
  pattern: /service_role/g,
};

/** Procura no texto todos os formatos de chave secreta do catálogo. */
export function findSecrets(
  text: string,
  catalog: readonly SecretFormat[] = SECRET_CATALOG,
): readonly FoundSecret[] {
  const found: FoundSecret[] = [];
  for (const format of catalog) {
    for (const [secret] of text.matchAll(format.pattern)) found.push({ format, secret });
  }
  for (const { token, role } of findTokenRoles(text)) {
    if (role === SUPABASE_FULL_ACCESS_ROLE) {
      found.push({ format: SUPABASE_FULL_ACCESS_TOKEN, secret: token });
    }
  }
  return found;
}
