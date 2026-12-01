"use client";

import { Button, Card } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import { EXAMPLE_CONNECTIONS } from "./example-settings";
import type { PlatformConnection } from "./example-settings";

/** As plataformas ligadas ao Leakd. Desconectar tira o acesso de leitura. */
export function ConnectionSettings(): ReactElement {
  return (
    <Card title="Conexões">
      <ul className="flex flex-col divide-y divide-border">
        {EXAMPLE_CONNECTIONS.map((connection) => (
          <li key={connection.platform} className="py-3 first:pt-0">
            <ConnectionRow connection={connection} />
          </li>
        ))}
      </ul>
      <Button asChild variant="link" className="mt-4">
        <Link href={ROUTES.home}>+ Conectar outra plataforma</Link>
      </Button>
    </Card>
  );
}

function ConnectionRow({ connection }: { readonly connection: PlatformConnection }): ReactElement {
  const [isConnected, setIsConnected] = useState(true);

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="font-semibold">{connection.platform}</span>
        <span className="text-small text-muted-foreground">
          {isConnected ? connection.detail : "desconectado"}
        </span>
      </div>
      <Button
        variant="secondary"
        aria-label={`${isConnected ? "Desconectar" : "Conectar"} o ${connection.platform}`}
        onClick={() => {
          setIsConnected(!isConnected);
        }}
      >
        {isConnected ? "Desconectar" : "Conectar"}
      </Button>
    </div>
  );
}
