import type { InsideSourceKind, Result } from "@leakd/motor";

import type { ConnectedPlatform } from "../contract/records";
import { CONNECTED_PLATFORMS } from "../contract/records";
import type { ConnectionVault } from "./connection-vault";
import type { MotorDatabase, MotorRow } from "./motor-database";

/** Uma conta de plataforma ligada, com o acesso já aberto pelo cofre. */
export interface StoredConnection {
  readonly id: string;
  readonly ownerId: string;
  readonly platform: ConnectedPlatform;
  readonly externalAccountId: string;
  readonly accountLabel: string;
  /** Vazio quando a plataforma dá acesso de curta duração, ou quando o cofre não abriu. */
  readonly access: string | null;
}

export type NewConnection = Omit<StoredConnection, "id">;

/** De onde um app é lido por dentro: o projeto e a conta ligada que o enxerga. */
export interface AppSource {
  readonly kind: InsideSourceKind;
  readonly externalProjectId: string;
  readonly projectLabel: string;
  readonly connection: StoredConnection;
}

export interface AppSourceLink {
  readonly appId: string;
  readonly ownerId: string;
  readonly kind: InsideSourceKind;
  readonly connectionId: string;
  readonly externalProjectId: string;
  readonly projectLabel: string;
}

/** O que o servidor grava e lê das contas ligadas. A pessoa nunca escreve aqui direto. */
export interface ConnectionDesk {
  /** Liga a conta, ou atualiza o nome e o acesso se ela já estava ligada. Devolve o número dela. */
  saveConnection(connection: NewConnection): Promise<Result<string>>;
  getConnection(ownerId: string, connectionId: string): Promise<Result<StoredConnection | null>>;
  /** Todas as contas ligadas da pessoa, para desligar tudo ao excluir a conta. */
  listConnections(ownerId: string): Promise<Result<readonly StoredConnection[]>>;
  /** Troca o acesso guardado, quando a plataforma dá um novo a cada uso. */
  renewAccess(connection: StoredConnection, access: string): Promise<Result<null>>;
  removeConnection(ownerId: string, connectionId: string): Promise<Result<null>>;
  linkAppSource(link: AppSourceLink): Promise<Result<null>>;
  unlinkAppSource(appId: string, ownerId: string, kind: InsideSourceKind): Promise<Result<null>>;
  listAppSources(appId: string): Promise<Result<readonly AppSource[]>>;
}

export const CONNECTION_DESK_ERRORS = {
  notFound: "A conta ligada não foi encontrada.",
  unavailable: "Não foi possível falar com o banco agora.",
} as const;

const CONNECTION_COLUMNS =
  "id, owner_id, platform, external_account_id, account_label, sealed_access";

const SAVE_CONNECTION = `insert into public.platform_connections
    (owner_id, platform, external_account_id, account_label, sealed_access)
  values ($1, $2, $3, $4, $5)
  on conflict (owner_id, platform, external_account_id) do update
    set account_label = excluded.account_label,
      sealed_access = excluded.sealed_access,
      updated_at = now()
  returning id`;

const GET_CONNECTION = `select ${CONNECTION_COLUMNS} from public.platform_connections
  where id = $1 and owner_id = $2`;

const LIST_CONNECTIONS = `select ${CONNECTION_COLUMNS} from public.platform_connections
  where owner_id = $1 order by created_at`;

const RENEW_ACCESS = `update public.platform_connections
  set sealed_access = $3, updated_at = now() where id = $1 and owner_id = $2`;

const REMOVE_CONNECTION = "delete from public.platform_connections where id = $1 and owner_id = $2";

const LINK_APP_SOURCE = `insert into public.app_sources
    (app_id, owner_id, kind, connection_id, external_project_id, project_label)
  values ($1, $2, $3, $4, $5, $6)
  on conflict (app_id, kind) do update
    set connection_id = excluded.connection_id,
      external_project_id = excluded.external_project_id,
      project_label = excluded.project_label`;

const UNLINK_APP_SOURCE =
  "delete from public.app_sources where app_id = $1 and owner_id = $2 and kind = $3";

const LIST_APP_SOURCES = `select app_sources.kind, app_sources.external_project_id,
    app_sources.project_label, ${prefixed("platform_connections", CONNECTION_COLUMNS)}
  from public.app_sources
  join public.platform_connections on platform_connections.id = app_sources.connection_id
  where app_sources.app_id = $1
  order by app_sources.kind`;

function prefixed(table: string, columns: string): string {
  return columns
    .split(", ")
    .map((column) => `${table}.${column}`)
    .join(", ");
}

/** Contas ligadas e de onde cada app é lido, com o acesso guardado sempre pelo cofre. */
export function createConnectionDesk(
  database: MotorDatabase,
  vault: ConnectionVault,
): ConnectionDesk {
  return { ...connectionMethods(database, vault), ...appSourceMethods(database, vault) };
}

type ConnectionMethods = Pick<
  ConnectionDesk,
  "saveConnection" | "getConnection" | "listConnections" | "renewAccess" | "removeConnection"
>;

function connectionMethods(database: MotorDatabase, vault: ConnectionVault): ConnectionMethods {
  const seal = (connection: NewConnection, access: string | null): string | null =>
    access === null ? null : vault.seal(access, connection);
  return {
    saveConnection: (connection) =>
      guard(async () => {
        const rows = await database.queryRows(SAVE_CONNECTION, [
          connection.ownerId,
          connection.platform,
          connection.externalAccountId,
          connection.accountLabel,
          seal(connection, connection.access),
        ]);
        return readId(rows[0]);
      }),
    getConnection: (ownerId, connectionId) =>
      guard(async () => {
        const rows = await database.queryRows(GET_CONNECTION, [connectionId, ownerId]);
        return rows[0] === undefined ? null : (readConnection(rows[0], vault) ?? null);
      }),
    listConnections: (ownerId) =>
      guard(async () => {
        const rows = await database.queryRows(LIST_CONNECTIONS, [ownerId]);
        return rows.flatMap((row) => readConnection(row, vault) ?? []);
      }),
    renewAccess: (connection, access) =>
      changeOne(database, RENEW_ACCESS, [
        connection.id,
        connection.ownerId,
        seal(connection, access),
      ]),
    removeConnection: (ownerId, connectionId) =>
      changeOne(database, REMOVE_CONNECTION, [connectionId, ownerId]),
  };
}

type AppSourceMethods = Pick<
  ConnectionDesk,
  "linkAppSource" | "unlinkAppSource" | "listAppSources"
>;

function appSourceMethods(database: MotorDatabase, vault: ConnectionVault): AppSourceMethods {
  return {
    linkAppSource: (link) =>
      changeOne(database, LINK_APP_SOURCE, [
        link.appId,
        link.ownerId,
        link.kind,
        link.connectionId,
        link.externalProjectId,
        link.projectLabel,
      ]),
    unlinkAppSource: (appId, ownerId, kind) =>
      guard(async () => {
        await database.execute(UNLINK_APP_SOURCE, [appId, ownerId, kind]);
        return null;
      }),
    listAppSources: (appId) =>
      guard(async () => {
        const rows = await database.queryRows(LIST_APP_SOURCES, [appId]);
        return rows.flatMap((row) => {
          const source = readAppSource(row, vault);
          return source === undefined ? [] : [source];
        });
      }),
  };
}

async function guard<Value>(run: () => Promise<Value | undefined>): Promise<Result<Value>> {
  try {
    const value = await run();
    return value === undefined
      ? { isSuccess: false, reason: CONNECTION_DESK_ERRORS.unavailable }
      : { isSuccess: true, value };
  } catch {
    return { isSuccess: false, reason: CONNECTION_DESK_ERRORS.unavailable };
  }
}

async function changeOne(
  database: MotorDatabase,
  statement: string,
  values: readonly (string | null)[],
): Promise<Result<null>> {
  try {
    const changedRows = await database.execute(statement, values);
    return changedRows === 1
      ? { isSuccess: true, value: null }
      : { isSuccess: false, reason: CONNECTION_DESK_ERRORS.notFound };
  } catch {
    return { isSuccess: false, reason: CONNECTION_DESK_ERRORS.unavailable };
  }
}

function readId(row: MotorRow | undefined): string | undefined {
  return typeof row?.id === "string" ? row.id : undefined;
}

const INSIDE_KINDS: ReadonlySet<string> = new Set<InsideSourceKind>([
  "code",
  "hosting",
  "database",
]);
const PLATFORMS: ReadonlySet<string> = new Set(CONNECTED_PLATFORMS);

function readConnection(row: MotorRow, vault: ConnectionVault): StoredConnection | undefined {
  const { id, owner_id, platform, external_account_id, account_label, sealed_access } = row;
  if (
    typeof id !== "string" ||
    typeof owner_id !== "string" ||
    typeof platform !== "string" ||
    !PLATFORMS.has(platform) ||
    typeof external_account_id !== "string" ||
    typeof account_label !== "string"
  ) {
    return undefined;
  }
  const connection = {
    id,
    ownerId: owner_id,
    platform: platform as ConnectedPlatform,
    externalAccountId: external_account_id,
    accountLabel: account_label,
  };
  const access =
    typeof sealed_access === "string" ? (vault.open(sealed_access, connection) ?? null) : null;
  return { ...connection, access };
}

function readAppSource(row: MotorRow, vault: ConnectionVault): AppSource | undefined {
  const { kind, external_project_id, project_label } = row;
  const connection = readConnection(row, vault);
  if (
    connection === undefined ||
    typeof kind !== "string" ||
    !INSIDE_KINDS.has(kind) ||
    typeof external_project_id !== "string" ||
    typeof project_label !== "string"
  ) {
    return undefined;
  }
  return {
    kind: kind as InsideSourceKind,
    externalProjectId: external_project_id,
    projectLabel: project_label,
    connection,
  };
}
