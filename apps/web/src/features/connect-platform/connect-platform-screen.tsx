"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { useDemoDelay } from "@/shared/demo-delay/use-demo-delay";
import { ROUTES } from "@/shared/routes/routes";

import styles from "./connect-platform-screen.module.css";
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
    <section className={styles.screen}>
      <Link className={styles.backLink} href={ROUTES.home}>
        ← Voltar
      </Link>
      <h1 className={styles.title}>Conectar o {platform}</h1>
      {authorization.state === "done" ? (
        <ProjectPicker />
      ) : (
        <div className={styles.authorize}>
          <p className={styles.lead}>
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

function PermissionList(): ReactElement {
  return (
    <dl className={styles.permissions}>
      <div>
        <dt>O Leakd vai poder</dt>
        <dd>Ler o código dos projetos que você escolher</dd>
        <dd>Avisar quando uma atualização abrir um problema</dd>
      </div>
      <div>
        <dt>O Leakd nunca vai</dt>
        <dd>Alterar, apagar ou publicar nada</dd>
        <dd>Guardar seu código depois da análise</dd>
      </div>
    </dl>
  );
}
