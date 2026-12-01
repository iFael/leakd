import { Score, StatusIndicator } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES, analysisPath } from "@/shared/routes/routes";

import { EXAMPLE_APPS, summarizeApps } from "./example-apps";
import type { MonitoredApp } from "./example-apps";
import styles from "./my-apps-screen.module.css";

/** Meus apps: todos os apps vigiados, com a nota e o estado de cada um. */
export function MyAppsScreen(): ReactElement {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Meus apps</h1>
          <p className={styles.muted}>{summarizeApps(EXAMPLE_APPS)}</p>
        </div>
        <Link className={styles.primaryLink} href={ROUTES.home}>
          + Verificar novo app
        </Link>
      </header>
      <ul className={styles.apps}>
        {EXAMPLE_APPS.map((app) => (
          <li key={app.id}>
            <AppRow app={app} />
          </li>
        ))}
      </ul>
      <p className={styles.plan}>
        <span>Plano Inicial · uma análise completa por projeto</span>
        <Link className={styles.link} href={ROUTES.plans}>
          Ver planos
        </Link>
      </p>
    </div>
  );
}

function AppRow({ app }: { readonly app: MonitoredApp }): ReactElement {
  return (
    <Link className={styles.app} href={analysisPath(app.analysisId)}>
      <span className={styles.appName}>
        <strong>{app.name}</strong>
        <span className={styles.muted}>{app.source}</span>
      </span>
      <Score value={app.score} size="medium" />
      <StatusIndicator status={app.status} />
      <span className={styles.muted}>{app.lastCheck}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
