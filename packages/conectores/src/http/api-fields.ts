import type { ConnectorFailure } from "../contract/connector-failure";

/** O que cada resposta de erro da API de uma plataforma quer dizer para o Leakd. */
export function describeStatus(status: number): ConnectorFailure | undefined {
  if (status >= 200 && status < 300) return undefined;
  if (status === 401) return "access-revoked";
  if (status === 403) return "authorization-refused";
  if (status === 404) return "project-not-found";
  if (status >= 500) return "platform-unavailable";
  return "unexpected-response";
}

/** Lê um campo de uma resposta desconhecida, sem confiar no formato. */
export function readField(value: unknown, field: string): unknown {
  if (typeof value !== "object" || value === null || !(field in value)) return undefined;
  return (value as Record<string, unknown>)[field];
}

/** Lê um campo de texto. Um número inteiro vira texto, como os números de conta. */
export function readString(value: unknown, field: string): string | undefined {
  const found = readField(value, field);
  if (typeof found === "number" && Number.isSafeInteger(found)) return String(found);
  return typeof found === "string" ? found : undefined;
}

/** Lê um campo de lista. Sem `field`, a própria resposta precisa ser a lista. */
export function readList(value: unknown, field?: string): readonly unknown[] {
  const list = field === undefined ? value : readField(value, field);
  return Array.isArray(list) ? (list as unknown[]) : [];
}
