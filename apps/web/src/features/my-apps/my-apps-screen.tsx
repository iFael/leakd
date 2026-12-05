import { Button, FOCUS_RING, Score, StatusIndicator, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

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
      <header className="flex flex-wrap items-end justify-between gap-4">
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
      <p className="text-small text-muted-foreground">O Leakd é gratuito nesta fase.</p>
    </div>
  );
}

const APP_ROW_CLASSES =
  "grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 py-4 xl:grid-cols-[minmax(0,1fr)_80px_160px_120px_auto] xl:gap-4 xl:px-6";

function AppList({ apps }: MyAppsScreenProps): ReactElement {
  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {apps.map((app) => (
        <li
          key={app.id}
          className="flex min-w-0 flex-col items-stretch gap-2 px-2 pb-4 xl:flex-row xl:items-center xl:justify-between xl:gap-4 xl:px-0 xl:pr-6 xl:pb-0"
        >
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

const SOURCE_LABELS: Readonly<Record<string, string>> = {
  code: "Código (GitHub)",
  hosting: "Hospedagem (Vercel)",
  database: "Banco de dados (Supabase)",
};

function describeSources(kinds: readonly string[]): string {
  return ["Site", ...kinds.map((kind) => SOURCE_LABELS[kind] ?? "Outra fonte")].join(" · ");
}

/** Com análise, a linha abre o resultado; sem análise ainda, só mostra o app. */
function AppRow({ app }: { readonly app: AppSummary }): ReactElement {
  const content = (
    <>
      <span className="col-span-2 flex min-w-0 flex-col gap-1 wrap-anywhere xl:col-span-1">
        <strong>{app.name}</strong>
        {app.source !== app.name && (
          <span className="text-small text-muted-foreground">{app.source}</span>
        )}
        <span className="text-small text-muted-foreground">
          {describeSources(app.sourceKinds ?? [])}
        </span>
      </span>
      <Score value={app.score} size="medium" status={app.status} />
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
