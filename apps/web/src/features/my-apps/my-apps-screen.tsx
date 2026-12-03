import { Button, FOCUS_RING, Score, StatusIndicator, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { CURRENT_PLAN } from "@/features/plans/plans";
import { ROUTES, analysisPath } from "@/shared/routes/routes";

import { AppActions } from "./app-actions";
import { summarizeApps } from "./app-summary";
import type { AppSummary } from "./app-summary";

interface MyAppsScreenProps {
  readonly apps: readonly AppSummary[];
}

/** Meus apps: todos os apps vigiados, com a nota e o estado de cada um. */
export function MyAppsScreen({ apps }: MyAppsScreenProps): ReactElement {
  return (
    <div className="flex w-full max-w-[960px] flex-col gap-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Meus apps</h1>
          <p className="text-small text-muted-foreground">{summarizeApps(apps)}</p>
        </div>
        {apps.length > 0 && (
          <Button asChild>
            <Link href={ROUTES.home}>+ Verificar novo app</Link>
          </Button>
        )}
      </header>
      {apps.length > 0 ? <AppList apps={apps} /> : <EmptyApps />}
      <p className="flex justify-between gap-4 text-small text-muted-foreground">
        <span>
          Plano {CURRENT_PLAN.name} · {CURRENT_PLAN.description}
        </span>
        <Button asChild variant="link">
          <Link href={ROUTES.plans}>Ver planos</Link>
        </Button>
      </p>
    </div>
  );
}

const APP_ROW_CLASSES =
  "grid min-w-0 grid-cols-[minmax(0,1fr)_80px_160px_120px_auto] items-center gap-4 px-6 py-4";

function AppList({ apps }: MyAppsScreenProps): ReactElement {
  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {apps.map((app) => (
        <li key={app.id} className="flex items-center justify-between gap-4 pr-6">
          <AppRow app={app} />
          <AppActions app={app} />
        </li>
      ))}
    </ul>
  );
}

/** Ainda sem nenhum app: convida a verificar o primeiro. */
function EmptyApps(): ReactElement {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-16 text-center">
      <p className="text-h3 font-bold">Nenhum app por aqui ainda.</p>
      <p className="text-muted-foreground">
        Verifique o seu primeiro app. Leva poucos minutos e não muda nada nele.
      </p>
      <Button asChild className="mt-3">
        <Link href={ROUTES.home}>Verificar meu primeiro app</Link>
      </Button>
    </div>
  );
}

/** Com análise, a linha abre o resultado; sem análise ainda, só mostra o app. */
function AppRow({ app }: { readonly app: AppSummary }): ReactElement {
  const content = (
    <>
      <span className="flex min-w-0 flex-col gap-1">
        <strong>{app.name}</strong>
        <span className="text-small text-muted-foreground">{app.source}</span>
      </span>
      <Score value={app.score} size="medium" />
      <StatusIndicator
        status={app.status}
        {...(app.statusLabel === null ? {} : { label: app.statusLabel })}
      />
      <span className="text-small text-muted-foreground">{app.lastCheck}</span>
    </>
  );
  if (app.analysisId === null) {
    return <div className={cn(APP_ROW_CLASSES, "flex-1")}>{content}</div>;
  }
  return (
    <Link
      className={cn(APP_ROW_CLASSES, "flex-1 hover:bg-surface", FOCUS_RING)}
      href={analysisPath(app.analysisId)}
    >
      {content}
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/** O banco não respondeu: avisa sem mostrar uma lista vazia que engana. */
export function MyAppsUnavailable(): ReactElement {
  return (
    <div className="flex w-full max-w-[960px] flex-col gap-3">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Meus apps</h1>
      <p role="alert" className="text-muted-foreground">
        Não conseguimos carregar os seus apps agora. Atualize a página daqui a pouco.
      </p>
    </div>
  );
}
