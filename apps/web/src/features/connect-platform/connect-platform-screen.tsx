import { Button } from "@leakd/interface";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { connectStartPath, ROUTES } from "@/shared/routes/routes";

interface ConnectPlatformScreenProps {
  /** O nome da plataforma, como a pessoa conhece. */
  readonly platform: string;
  /** O conector da plataforma, quando o Leakd já sabe ligar a ela. */
  readonly connectorId: string | undefined;
  readonly errorMessage?: string | undefined;
}

/** Conectar a plataforma onde está o código: explica o que o Leakd pode e leva até ela. */
export function ConnectPlatformScreen({
  platform,
  connectorId,
  errorMessage,
}: ConnectPlatformScreenProps): ReactElement {
  return (
    <section className="flex w-full max-w-[640px] flex-col gap-6">
      <BackLink href={ROUTES.home} />
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Conectar o {platform}</h1>
      {connectorId === undefined ? (
        <p className="text-body-lg">
          O Leakd ainda não liga ao {platform}. Por enquanto, dá para analisar o app pelo endereço
          dele, como um visitante veria.
        </p>
      ) : (
        <div className="flex flex-col items-start gap-6">
          <p className="text-body-lg">
            Você vai entrar no {platform} e escolher o que o Leakd pode ler. Depois volta para cá
            para dizer de qual app é cada projeto.
          </p>
          <PermissionList />
          {errorMessage !== undefined && (
            <p role="alert" className="text-small text-status-danger">
              {errorMessage}
            </p>
          )}
          <Button asChild>
            {/* Link comum: a rota leva até a plataforma e não pode ser carregada antes do clique. */}
            <a href={connectStartPath(connectorId)}>Autorizar no {platform}</a>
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
