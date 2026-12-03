/**
 * Confere se o endereço do app é um dos domínios confirmados do projeto na hospedagem.
 * A hospedagem só confirma um domínio depois que o dono dele provou que manda nele,
 * então o app de um domínio do projeto é de quem é dono do projeto.
 */
export function isAddressOnDomains(address: string, domains: readonly string[]): boolean {
  if (!URL.canParse(address)) return false;
  const hostname = withoutWww(new URL(address).hostname);
  return domains.some((domain) => withoutWww(domain) === hostname);
}

/** O mesmo nome, com ou sem "www." e sem diferenciar maiúsculas. */
function withoutWww(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/^www\./, "");
}
