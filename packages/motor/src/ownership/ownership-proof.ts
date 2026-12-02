/** O nome da linha que vai no <head> do site e o começo do registro no domínio. */
export const OWNERSHIP_PROOF_NAME = "leakd-verificacao";

/** O registro TXT fica num nome próprio, para não brigar com outros registros do domínio. */
export const OWNERSHIP_DNS_LABEL = "_leakd";

const TOKEN_FORMAT = /^lkd-[0-9a-f]{32}$/;

/** Confere o formato do código antes de procurar por ele. */
export function isOwnershipToken(token: string): boolean {
  return TOKEN_FORMAT.test(token);
}

/** A linha que a pessoa cola no <head> da página inicial. */
export function ownershipMetaTag(token: string): string {
  return `<meta name="${OWNERSHIP_PROOF_NAME}" content="${token}">`;
}

/** O registro TXT que a pessoa cria no domínio: o nome e o valor. */
export function ownershipDnsRecord(
  token: string,
  hostname: string,
): { readonly name: string; readonly value: string } {
  return {
    name: `${OWNERSHIP_DNS_LABEL}.${hostname}`,
    value: `${OWNERSHIP_PROOF_NAME}=${token}`,
  };
}
