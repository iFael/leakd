import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES, analysisPath, findingPath } from "@/shared/routes/routes";

import styles from "./home-screen.module.css";

const EXAMPLE_ANALYSIS_ID = "exemplo";
const EXAMPLE_FINDING_ID = "banco-aberto";

const SCREENS = [
  { href: ROUTES.signIn, label: "Entrar ou criar conta" },
  { href: ROUTES.welcome, label: "Boas-vindas" },
  { href: ROUTES.proveOwnership, label: "Provar que o app é seu" },
  { href: ROUTES.connectPlatform, label: "Conectar plataforma" },
  { href: ROUTES.assistant, label: "No assistente e no terminal" },
  { href: analysisPath(EXAMPLE_ANALYSIS_ID), label: "Resultado da análise" },
  { href: findingPath(EXAMPLE_ANALYSIS_ID, EXAMPLE_FINDING_ID), label: "Resolver o problema" },
  { href: ROUTES.myApps, label: "Meus apps" },
  { href: ROUTES.plans, label: "Planos e pagamento" },
  { href: ROUTES.settings, label: "Configurações" },
] as const;

/** Atalho provisório para todas as telas enquanto o fluxo de verdade não existe. Sai na Fase 2. */
export function ScreenMap(): ReactElement {
  return (
    <nav aria-label="Todas as telas" className={styles.screenMap}>
      <h2 className={styles.screenMapTitle}>Todas as telas (provisório)</h2>
      <ul className={styles.screenMapList}>
        {SCREENS.map((screen) => (
          <li key={screen.href}>
            <Link href={screen.href}>{screen.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
