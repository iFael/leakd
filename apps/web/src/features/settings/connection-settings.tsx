"use client";

import type { PlatformConnection } from "@leakd/dados";
import { Button, Card } from "@leakd/interface";
import Link from "next/link";
import { useActionState } from "react";
import type { ReactElement } from "react";

import { disconnectPlatform } from "@/features/connections/disconnect-action";
import { INITIAL_DISCONNECT_STATE } from "@/features/connections/disconnect-state";
import { PLATFORM_NAMES } from "@/features/connections/platform-names";
import { platformWords } from "@/shared/platforms/platform-words";
import { ROUTES } from "@/shared/routes/routes";

interface ConnectionSettingsProps {
  /** As contas ligadas, ou nada quando não deu para carregar. */
  readonly connections: readonly PlatformConnection[] | undefined;
}

/** As plataformas ligadas ao Leakd, cada uma com o botão de desligar. */
export function ConnectionSettings({ connections }: ConnectionSettingsProps): ReactElement {
  return (
    <Card title="Conexões">
      <ConnectionList connections={connections} />
      <Button asChild variant="link" className="mt-4">
        <Link href={ROUTES.home}>+ Conectar uma plataforma</Link>
      </Button>
    </Card>
  );
}

function ConnectionList({ connections }: ConnectionSettingsProps): ReactElement {
  if (connections === undefined) {
    return (
      <p role="alert" className="text-muted-foreground">
        Não conseguimos carregar as conexões agora. Atualize a página daqui a pouco.
      </p>
    );
  }
  if (connections.length === 0) {
    return <p className="text-muted-foreground">Nenhuma plataforma conectada ainda.</p>;
  }
  return (
    <ul className="flex flex-col divide-y divide-border">
      {connections.map((connection) => (
        <ConnectionRow key={connection.id} connection={connection} />
      ))}
    </ul>
  );
}

function ConnectionRow({ connection }: { readonly connection: PlatformConnection }): ReactElement {
  const [state, formAction, isPending] = useActionState(
    disconnectPlatform,
    INITIAL_DISCONNECT_STATE,
  );
  const platformName = PLATFORM_NAMES[connection.platform];
  return (
    <li className="flex flex-col gap-2 py-3">
      <form action={formAction} className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-semibold">{platformName}</span>
          <span className="text-small text-muted-foreground">{connection.accountLabel}</span>
        </div>
        <input type="hidden" name="conexao" value={connection.id} />
        <Button
          type="submit"
          variant="secondary"
          disabled={isPending}
          aria-label={`Desligar ${platformWords(platformName).the}`}
        >
          {isPending ? "Desligando…" : "Desligar"}
        </Button>
      </form>
      {state.message !== undefined && (
        <p
          role={state.isError === true ? "alert" : "status"}
          className="text-small text-muted-foreground"
        >
          {state.message}
        </p>
      )}
    </li>
  );
}
