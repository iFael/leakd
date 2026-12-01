"use client";

import { Button } from "@leakd/interface";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { useDemoDelay } from "@/shared/demo-delay/use-demo-delay";
import { ROUTES } from "@/shared/routes/routes";

import { ProjectPicker } from "./project-picker";

/** Tempo da autorização na demonstração. Na Etapa 5 a pessoa autoriza na plataforma de verdade. */
export const AUTHORIZATION_DURATION_IN_MS = 1200;

interface ConnectPlatformScreenProps {
  readonly platform: string;
}

/** Conectar a plataforma onde está o código e escolher o projeto. */
export function ConnectPlatformScreen({ platform }: ConnectPlatformScreenProps): ReactElement {
  const authorization = useDemoDelay(AUTHORIZATION_DURATION_IN_MS);
  const isAuthorizing = authorization.state === "waiting";

  return (
    <section className="flex w-full max-w-[640px] flex-col gap-6">
      <BackLink href={ROUTES.home} />
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Conectar o {platform}</h1>
      {authorization.state === "done" ? (
        <ProjectPicker />
      ) : (
        <div className="flex flex-col items-start gap-6">
          <p className="text-body-lg">
            Você vai entrar no {platform} e autorizar o Leakd. Depois volta para cá para escolher o
            projeto.
          </p>
          <PermissionList />
          <Button disabled={isAuthorizing} onClick={authorization.start}>
            {isAuthorizing ? `Abrindo o ${platform}…` : `Autorizar no ${platform}`}
          </Button>
        </div>
      )}
    </section>
  );
}

const PERMISSION_GROUP_CLASSES = "flex flex-col gap-2 rounded-lg border border-border p-4";
const PERMISSION_CLASSES = "text-small text-muted-foreground";

function PermissionList(): ReactElement {
  return (
    <dl className="grid w-full grid-cols-2 gap-4">
      <div className={PERMISSION_GROUP_CLASSES}>
        <dt className="font-semibold">O Leakd vai poder</dt>
        <dd className={PERMISSION_CLASSES}>Ler o código dos projetos que você escolher</dd>
        <dd className={PERMISSION_CLASSES}>Avisar quando uma atualização abrir um problema</dd>
      </div>
      <div className={PERMISSION_GROUP_CLASSES}>
        <dt className="font-semibold">O Leakd nunca vai</dt>
        <dd className={PERMISSION_CLASSES}>Alterar, apagar ou publicar nada</dd>
        <dd className={PERMISSION_CLASSES}>Guardar seu código depois da análise</dd>
      </div>
    </dl>
  );
}
