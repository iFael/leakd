import { SeverityIndicator } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { analysisPath } from "@/shared/routes/routes";

import styles from "./finding-screen.module.css";
import { FixInstructions } from "./fix-instructions";
import type { LocatedFinding } from "./locate-finding";
import { RecheckPanel } from "./recheck-panel";

interface FindingScreenProps {
  readonly analysisId: string;
  readonly located: LocatedFinding;
}

/** Resolver: o que é o problema, por que importa e como corrigir. */
export function FindingScreen({ analysisId, located }: FindingScreenProps): ReactElement {
  const { finding, position, total } = located;

  return (
    <article className={styles.screen}>
      <Link className={styles.backLink} href={analysisPath(analysisId)}>
        ← Voltar ao resultado
      </Link>
      <p className={styles.position}>
        <SeverityIndicator severity={finding.severity} />
        <span>
          · problema {position} de {total}
        </span>
      </p>
      <h1 className={styles.title}>{finding.title}</h1>
      <p className={styles.explanation}>{finding.guide.explanation}</p>
      <FixInstructions key={finding.id} guide={finding.guide} />
      <RecheckPanel
        key={finding.id}
        analysisId={analysisId}
        fixedConfirmation={finding.guide.fixedConfirmation}
        nextFinding={located.nextFinding}
      />
    </article>
  );
}
