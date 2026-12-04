import "server-only";

import { findConnector, isPlatformId } from "@leakd/conectores";
import type { Connector, ConnectionGrant, ConnectorFailure } from "@leakd/conectores";
import { readCurrentPerson } from "@leakd/dados";

import { PLATFORM_NAMES } from "@/features/connections/platform-names";
import { getConnectors } from "@/shared/motor/connectors";
import { getConnectionDesk, getEventLog } from "@/shared/motor/motor-services";
import { connectPlatformPath, connectProjectsPath, ROUTES } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import type { ConnectError } from "./connect-errors";
import { isSameState } from "./connection-state";

/** Tempo para a plataforma confirmar a autorização. */
const AUTHORIZATION_TIME_LIMIT_IN_MS = 20_000;

/**
 * Termina de ligar a conta quando a plataforma devolve a pessoa: confere o estado, deixa a
 * plataforma confirmar que a conta é dela e guarda. Devolve para onde mandar a pessoa.
 */
export async function finishConnection(
  platform: string,
  query: URLSearchParams,
  savedState: string | undefined,
): Promise<string> {
  const connector = isPlatformId(platform) ? findConnector(getConnectors(), platform) : undefined;
  if (connector === undefined) return ROUTES.connectPlatform;
  if (!isSameState(savedState, query.get("state"))) return withError(connector, "expirado");
  const grant = await connector.completeAuthorization(
    new Map(query),
    AbortSignal.timeout(AUTHORIZATION_TIME_LIMIT_IN_MS),
  );
  if (!grant.isSuccess) return withError(connector, toConnectError(grant.reason));
  const connectionId = await saveGrant(connector, grant.value);
  return connectionId === undefined
    ? withError(connector, "indisponivel")
    : connectProjectsPath(connectionId);
}

async function saveGrant(
  connector: Connector,
  grant: ConnectionGrant,
): Promise<string | undefined> {
  const person = await readCurrentPerson(await createSupabaseServerClient());
  const desk = getConnectionDesk();
  if (!person.isSuccess || desk === undefined) return undefined;
  const saved = await desk.saveConnection({
    ownerId: person.value.id,
    platform: connector.id,
    ...grant,
  });
  await getEventLog().record({
    level: saved.isSuccess ? "info" : "error",
    event: "connection.added",
    outcome: saved.isSuccess ? "saved" : "failed",
    details: { platform: connector.id },
  });
  return saved.isSuccess ? saved.value : undefined;
}

function toConnectError(reason: ConnectorFailure): ConnectError {
  if (reason === "authorization-refused") return "recusado";
  if (reason === "account-not-owned") return "outra-conta";
  return "indisponivel";
}

function withError(connector: Connector, error: ConnectError): string {
  const path = connectPlatformPath(PLATFORM_NAMES[connector.id]);
  return `${path}&${new URLSearchParams({ erro: error }).toString()}`;
}
