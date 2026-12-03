import type { AlertChoices, PlatformConnection } from "@leakd/dados";
import { Button, Card } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { CURRENT_PLAN } from "@/features/plans/plans";
import { signOut } from "@/features/session/sign-out-action";
import { ROUTES } from "@/shared/routes/routes";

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

/** Configurações: conta, avisos, plataformas conectadas, plano e saída. */
export function SettingsScreen({ account, connections }: SettingsScreenProps): ReactElement {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-6">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Configurações</h1>
      <AccountSettings name={account.name} email={account.email} />
      <AlertSettings alerts={account.alerts} />
      <ConnectionSettings connections={connections} />
      <PlanSummary />
      <AccountActions />
    </div>
  );
}

function PlanSummary(): ReactElement {
  return (
    <Card title="Plano">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Plano {CURRENT_PLAN.name}</span>
          <span className="text-small text-muted-foreground">{CURRENT_PLAN.description}</span>
        </div>
        <Button asChild variant="secondary">
          <Link href={ROUTES.plans}>Trocar plano</Link>
        </Button>
      </div>
    </Card>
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
