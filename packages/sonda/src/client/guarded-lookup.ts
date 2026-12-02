import type { LookupAddress } from "node:dns";
import { lookup } from "node:dns/promises";
import type { LookupFunction } from "node:net";

/** Marca o erro de endereço barrado, para virar "blocked-address" e não "unreachable". */
export const BLOCKED_ADDRESS_ERROR_CODE = "LEAKD_BLOCKED_ADDRESS";

export type AddressPolicy = (address: string) => boolean;

/**
 * Resolve o nome e só deixa conectar se TODOS os endereços forem permitidos.
 * A conexão usa o mesmo endereço que foi conferido, então um DNS que muda de
 * resposta entre a conferência e a conexão (DNS rebinding) não passa.
 */
export function createGuardedLookup(isAddressAllowed: AddressPolicy): LookupFunction {
  return (hostname, options, callback) => {
    resolveAllowedAddress(hostname, isAddressAllowed).then(
      (resolved) => {
        if (options.all === true) {
          callback(null, [resolved]);
          return;
        }
        callback(null, resolved.address, resolved.family);
      },
      (error: unknown) => {
        callback(error instanceof Error ? error : new Error(String(error)), "", 0);
      },
    );
  };
}

async function resolveAllowedAddress(
  hostname: string,
  isAddressAllowed: AddressPolicy,
): Promise<LookupAddress> {
  const addresses = await lookup(hostname, { all: true, order: "verbatim" });
  const [first] = addresses;
  const hasBlockedAddress = addresses.some((entry) => !isAddressAllowed(entry.address));
  if (first === undefined || hasBlockedAddress) {
    throw Object.assign(new Error("Endereço barrado"), { code: BLOCKED_ADDRESS_ERROR_CODE });
  }
  return first;
}
