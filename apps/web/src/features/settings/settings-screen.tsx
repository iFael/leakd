import type { AlertChoices, PlatformConnection } from "@leakd/dados";
import { Button, Card } from "@leakd/interface";
import type { ReactElement } from "react";

import { signOut } from "@/features/session/sign-out-action";

import { AccountSettings } from "./account-settings";
import { AlertSettings } from "./alert-settings";
import { ConnectionSettings } from "./connection-settings";
import { DeleteAccount } from "./delete-account";

interface SettingsScreenProps {
  readonly account: {
    readonly name: string;
    readonly email: string;
    readonly alerts: AlertChoices;
  };
  /** As contas de plataforma ligadas, ou nada quando não deu para carregar. */
  readonly connections: readonly PlatformConnection[] | undefined;
}

/** Configurações: conta, avisos, plataformas conectadas, acesso gratuito e saída. */
export function SettingsScreen({ account, connections }: SettingsScreenProps): ReactElement {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-6">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Configurações</h1>
      <AccountSettings name={account.name} email={account.email} />
      <AlertSettings alerts={account.alerts} />
      <ConnectionSettings connections={connections} />
      <Card title="Acesso">
        <p className="text-muted-foreground">
          O Leakd é gratuito nesta fase. Não há cobrança nem planos pagos disponíveis.
        </p>
      </Card>
      <AccountActions />
    </div>
  );
}

function AccountActions(): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
      <form action={signOut}>
        <Button type="submit" variant="secondary">
          Sair da conta
        </Button>
      </form>
      <DeleteAccount />
    </div>
  );
}

/** O banco não respondeu: avisa em vez de mostrar campos vazios. */
export function SettingsUnavailable(): ReactElement {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-3">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Configurações</h1>
      <p role="alert" className="text-muted-foreground">
        Não conseguimos carregar a sua conta agora. Atualize a página daqui a pouco.
      </p>
      <form action={signOut}>
        <Button type="submit" variant="secondary">
          Sair da conta
        </Button>
      </form>
    </div>
  );
}
