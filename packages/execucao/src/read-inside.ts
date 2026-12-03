import type { Connector, PlatformId, PlatformReading, PlatformSession } from "@leakd/conectores";
import { findConnector, PLATFORM_READS } from "@leakd/conectores";
import type { AppSource, ConnectionDesk } from "@leakd/dados/motor";
import type { InsideSourceKind, InsideSources } from "@leakd/motor";
import { INSIDE_SOURCE_KINDS } from "@leakd/motor";

import type { HostingDomainsReader } from "./recheck-ownership";

/** Lê o app por dentro, dentro do tempo da análise. */
export type InsideReader = (signal: AbortSignal) => Promise<InsideSources>;

export interface InsideReaderParts {
  /** Os conectores que o servidor montou, um por plataforma. */
  readonly connectors: readonly Connector[];
  readonly desk: ConnectionDesk;
}

type Reading =
  | { readonly kind: InsideSourceKind; readonly isRead: false }
  | { readonly kind: InsideSourceKind; readonly isRead: true; readonly value: unknown };

/**
 * Lê, pelos conectores, cada projeto ligado ao app (código, hospedagem e banco). O que
 * não deu para ler fica marcado, e as verificações dele saem como "não deu para verificar".
 */
export function createInsideReader(appId: string, parts: InsideReaderParts): InsideReader {
  return async (signal) => {
    const sources = await parts.desk.listAppSources(appId);
    // Sem saber o que está ligado, nenhuma verificação por dentro pode dizer que passou.
    if (!sources.isSuccess) return { unreadable: INSIDE_SOURCE_KINDS };
    const readings = await Promise.all(
      sources.value.map((source) => readOne(source, parts, signal)),
    );
    return combine(readings);
  };
}

async function readOne(
  source: AppSource,
  parts: InsideReaderParts,
  signal: AbortSignal,
): Promise<Reading> {
  const unread: Reading = { kind: source.kind, isRead: false };
  const session = await openSourceSession(source, parts, signal);
  if (session === undefined) return unread;
  const reading = await session.read(source.externalProjectId);
  return reading.isSuccess ? { kind: source.kind, isRead: true, value: reading.value } : unread;
}

/**
 * A versão atual do código ligado ao app (no GitHub, a última mudança da branch
 * principal), sem ler o código. Nada quando o app não tem código ligado ou não deu
 * para perguntar à plataforma.
 */
export async function readCodeVersion(
  appId: string,
  parts: InsideReaderParts,
  signal: AbortSignal,
): Promise<string | undefined> {
  const sources = await parts.desk.listAppSources(appId);
  const code = sources.isSuccess
    ? sources.value.find((source) => source.kind === "code")
    : undefined;
  if (code === undefined) return undefined;
  const session = await openSourceSession(code, parts, signal);
  const version = await session?.currentVersion(code.externalProjectId);
  return version?.isSuccess === true ? version.value : undefined;
}

/**
 * Os domínios confirmados do projeto da hospedagem ligado ao app, para conferir a prova
 * pela hospedagem. `null` quando o app não tem hospedagem ligada; nada quando não deu
 * para perguntar à plataforma agora.
 */
export function createHostingDomainsReader(parts: InsideReaderParts): HostingDomainsReader {
  return async (appId, signal) => {
    const sources = await parts.desk.listAppSources(appId);
    if (!sources.isSuccess) return undefined;
    const hosting = sources.value.find((source) => source.kind === "hosting");
    if (hosting === undefined) return null;
    const session = await openSourceSession(hosting, parts, signal);
    const reading = await session?.read(hosting.externalProjectId);
    if (reading?.isSuccess !== true) return undefined;
    const { domains } = reading.value as PlatformReading<"vercel">;
    return domains;
  };
}

async function openSourceSession(
  source: AppSource,
  parts: InsideReaderParts,
  signal: AbortSignal,
): Promise<PlatformSession<PlatformId> | undefined> {
  const { platform } = source.connection;
  const connector = findConnector(parts.connectors, platform);
  if (connector === undefined || PLATFORM_READS[platform] !== source.kind) return undefined;
  const session = await connector.openSession(source.connection, signal);
  if (!session.isSuccess) return undefined;
  const { renewedAccess } = session.value;
  // O acesso antigo deixa de valer quando a plataforma dá um novo: guardar antes de ler.
  if (renewedAccess !== null) await parts.desk.renewAccess(source.connection, renewedAccess);
  return session.value;
}

function combine(readings: readonly Reading[]): InsideSources {
  const read = Object.fromEntries(
    readings.flatMap((reading) => (reading.isRead ? [[reading.kind, reading.value]] : [])),
  ) as Omit<InsideSources, "unreadable">;
  const unreadable = readings.filter((reading) => !reading.isRead).map((reading) => reading.kind);
  return unreadable.length === 0 ? read : { ...read, unreadable };
}
