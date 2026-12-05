import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { platformWords } from "@/shared/platforms/platform-words";
import type { PlatformWords } from "@/shared/platforms/platform-words";
import { connectProjectsPath, connectStartPath, ROUTES } from "@/shared/routes/routes";

/** Uma conta da plataforma que a pessoa já ligou ao Leakd. */
export interface LinkedAccount {
  readonly connectionId: string;
  readonly accountLabel: string;
}

interface ConnectPlatformScreenProps {
  /** O nome da plataforma, como a pessoa conhece. */
  readonly platform: string;
  /** O conector da plataforma, quando o Leakd já sabe ligar a ela. */
  readonly connectorId: string | undefined;
  readonly errorMessage?: string | undefined;
  /** As contas desta plataforma que a pessoa já ligou: dá para ir direto aos projetos. */
  readonly linkedAccounts?: readonly LinkedAccount[];
}

/** Conectar a plataforma onde está o código: explica o que o Leakd pode e leva até ela. */
export function ConnectPlatformScreen({
  platform,
  connectorId,
  errorMessage,
  linkedAccounts = [],
}: ConnectPlatformScreenProps): ReactElement {
  const words = platformWords(platform);
  return (
    <section className="flex w-full max-w-[640px] flex-col gap-6">
      <BackLink href={ROUTES.home} />
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Conectar {words.the}</h1>
      {connectorId === undefined ? (
        <p className="text-body-lg">
          O Leakd ainda não liga {words.to}. Por enquanto, dá para analisar o app pelo endereço
          dele, como um visitante veria.
        </p>
      ) : (
        <div className="flex flex-col items-start gap-6">
          <p className="text-body-lg">
            Você vai entrar {words.at} e escolher o que o Leakd pode ler. Depois volta para cá para
            dizer de qual app é cada projeto.
          </p>
          <PermissionList connectorId={connectorId} />
          {errorMessage !== undefined && (
            <p role="alert" className="text-small text-status-danger">
              {errorMessage}
            </p>
          )}
          <LinkedAccountList accounts={linkedAccounts} />
          <AuthorizeButton
            connectorId={connectorId}
            words={words}
            hasLinkedAccount={linkedAccounts.length > 0}
          />
        </div>
      )}
    </section>
  );
}

interface AuthorizeButtonProps {
  readonly connectorId: string;
  readonly words: PlatformWords;
  readonly hasLinkedAccount: boolean;
}

/** Leva até a plataforma. Para quem já ligou uma conta, fica em segundo plano. */
function AuthorizeButton({
  connectorId,
  words,
  hasLinkedAccount,
}: AuthorizeButtonProps): ReactElement {
  return (
    <Button asChild variant={hasLinkedAccount ? "secondary" : "primary"}>
      {/* Link comum: a rota leva até a plataforma e não pode ser carregada antes do clique. */}
      <a href={connectStartPath(connectorId)}>
        {hasLinkedAccount ? `Ligar outra conta ${words.at}` : `Autorizar ${words.at}`}
      </a>
    </Button>
  );
}

/** Quem já ligou a conta não precisa autorizar de novo: escolhe o projeto e pronto. */
function LinkedAccountList({
  accounts,
}: {
  readonly accounts: readonly LinkedAccount[];
}): ReactElement | null {
  if (accounts.length === 0) return null;
  return (
    <ul className="flex w-full flex-col gap-2">
      {accounts.map((account) => (
        <li
          key={account.connectionId}
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border p-4"
        >
          <span className="text-small">
            Conta <strong>{account.accountLabel}</strong> já ligada
          </span>
          <Button asChild>
            <Link href={connectProjectsPath(account.connectionId)}>Escolher o projeto</Link>
          </Button>
        </li>
      ))}
    </ul>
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
  supabase: {
    can: [
      "Ler as regras de acesso do banco dos projetos que você escolher",
      "Ver quais pastas de arquivos estão abertas a qualquer pessoa",
    ],
    never: ["Ler o conteúdo das suas tabelas", "Alterar, apagar ou publicar nada"],
  },
};

function PermissionList({ connectorId }: { readonly connectorId: string }): ReactElement {
  const permissions = PERMISSIONS[connectorId] ?? CODE_PERMISSIONS;
  return (
    <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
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
