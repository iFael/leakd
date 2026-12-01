import { Button, FOCUS_RING, Score, StatusIndicator, cn } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES, analysisPath } from "@/shared/routes/routes";

import { EXAMPLE_APPS, summarizeApps } from "./example-apps";
import type { MonitoredApp } from "./example-apps";

/** Meus apps: todos os apps vigiados, com a nota e o estado de cada um. */
export function MyAppsScreen(): ReactElement {
  return (
    <div className="flex w-full max-w-[960px] flex-col gap-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Meus apps</h1>
          <p className="text-small text-muted-foreground">{summarizeApps(EXAMPLE_APPS)}</p>
        </div>
        <Button asChild>
          <Link href={ROUTES.home}>+ Verificar novo app</Link>
        </Button>
      </header>
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {EXAMPLE_APPS.map((app) => (
          <li key={app.id}>
            <AppRow app={app} />
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-4 text-small text-muted-foreground">
        <span>Plano Inicial · uma análise completa por projeto</span>
        <Button asChild variant="link">
          <Link href={ROUTES.plans}>Ver planos</Link>
        </Button>
      </p>
    </div>
  );
}

const APP_ROW_CLASSES = cn(
  "grid grid-cols-[minmax(0,1fr)_80px_160px_120px_auto] items-center gap-4 px-6 py-4",
  "hover:bg-surface",
  FOCUS_RING,
);

function AppRow({ app }: { readonly app: MonitoredApp }): ReactElement {
  return (
    <Link className={APP_ROW_CLASSES} href={analysisPath(app.analysisId)}>
      <span className="flex min-w-0 flex-col gap-1">
        <strong>{app.name}</strong>
        <span className="text-small text-muted-foreground">{app.source}</span>
      </span>
      <Score value={app.score} size="medium" />
      <StatusIndicator status={app.status} />
      <span className="text-small text-muted-foreground">{app.lastCheck}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
