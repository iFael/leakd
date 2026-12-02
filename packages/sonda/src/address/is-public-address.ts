import { BlockList, isIP } from "node:net";

/**
 * Faixas que não são a internet pública: a própria máquina, redes privadas,
 * redes das hospedagens e de nuvem (onde mora o endereço de metadados que
 * entrega credenciais), endereços de documentação e reservados.
 * Fonte: registros de endereços especiais da IANA (IPv4 e IPv6).
 */
const BLOCKED_IPV4_RANGES: readonly (readonly [string, number])[] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

const BLOCKED_IPV6_RANGES: readonly (readonly [string, number])[] = [
  ["::", 128],
  ["::1", 128],
  ["::", 96],
  ["64:ff9b::", 96],
  ["64:ff9b:1::", 48],
  ["100::", 64],
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["fc00::", 7],
  ["fe80::", 10],
  ["fec0::", 10],
  ["ff00::", 8],
];

const BLOCKED_ADDRESSES = createBlockList();

function createBlockList(): BlockList {
  const blockList = new BlockList();
  for (const [network, prefix] of BLOCKED_IPV4_RANGES) {
    blockList.addSubnet(network, prefix, "ipv4");
  }
  for (const [network, prefix] of BLOCKED_IPV6_RANGES) {
    blockList.addSubnet(network, prefix, "ipv6");
  }
  return blockList;
}

const IPV4_MAPPED_PREFIX = /^::ffff:/i;

/** Diz se um endereço IP é da internet pública. Qualquer dúvida conta como "não". */
export function isPublicAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return !BLOCKED_ADDRESSES.check(address, "ipv4");
  if (version !== 6) return false;

  // Um IPv6 que só embrulha um IPv4 (::ffff:10.0.0.1) é julgado pelo IPv4 de dentro.
  if (IPV4_MAPPED_PREFIX.test(address)) {
    return isPublicMappedAddress(address.replace(IPV4_MAPPED_PREFIX, ""));
  }
  return !BLOCKED_ADDRESSES.check(address, "ipv6");
}

function isPublicMappedAddress(embedded: string): boolean {
  if (isIP(embedded) === 4) return isPublicAddress(embedded);
  // Forma hexadecimal (::ffff:a00:1): converte os dois blocos finais em IPv4.
  const blocks = embedded.split(":");
  const [high, low] = blocks.map((block) => Number.parseInt(block, 16));
  if (blocks.length !== 2 || high === undefined || low === undefined) return false;
  if (Number.isNaN(high) || Number.isNaN(low)) return false;
  return isPublicAddress(
    [high >> 8, high & 0xff, low >> 8, low & 0xff].map((part) => String(part)).join("."),
  );
}
