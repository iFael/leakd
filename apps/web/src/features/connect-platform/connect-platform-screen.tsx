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
          <PermissionList connectorId={connectorId} />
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

interface Permissions {
  readonly can: readonly string[];
  readonly never: readonly string[];
}

/** O que o Leakd pode e nunca vai fazer em cada tipo de plataforma. */
const CODE_PERMISSIONS: Permissions = {
  can: [
    "Ler o código dos projetos que você escolher",
    "Avisar quando uma atualização abrir um problema",
  ],
  never: ["Alterar, apagar ou publicar nada", "Guardar seu código depois da análise"],
};

const PERMISSIONS: Readonly<Record<string, Permissions>> = {
  vercel: {
    can: [
      "Ler as configurações dos projetos que você escolher",
      "Confirmar que o app é seu pelo domínio, sem colar código",
    ],
    never: ["Alterar, apagar ou publicar nada", "Ler as variáveis e chaves do seu app"],
  },
};

function PermissionList({ connectorId }: { readonly connectorId: string }): ReactElement {
  const permissions = PERMISSIONS[connectorId] ?? CODE_PERMISSIONS;
  return (
    <dl className="grid w-full grid-cols-2 gap-4">
      <div className={PERMISSION_GROUP_CLASSES}>
        <dt className="font-semibold">O Leakd vai poder</dt>
        {permissions.can.map((item) => (
          <dd key={item} className={PERMISSION_CLASSES}>
            {item}
          </dd>
        ))}
      </div>
      <div className={PERMISSION_GROUP_CLASSES}>
        <dt className="font-semibold">O Leakd nunca vai</dt>
        {permissions.never.map((item) => (
          <dd key={item} className={PERMISSION_CLASSES}>
            {item}
          </dd>
        ))}
      </div>
    </dl>
  );
}
