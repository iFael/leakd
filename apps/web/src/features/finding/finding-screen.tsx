import type { CheckSource } from "@leakd/motor";
import { SeverityIndicator } from "@leakd/interface";
import type { ReactElement } from "react";

import { BackLink } from "@/shared/back-link/back-link";
import { analysisPath } from "@/shared/routes/routes";

import { FixInstructions } from "./fix-instructions";
import type { LocatedFinding } from "./locate-finding";
import { RecheckPanel } from "./recheck-panel";

/** De onde veio o problema, como a pessoa entende. */
const SOURCE_LABELS = {
  site: "visto de fora, na página do app",
  code: "visto por dentro, no código",
  hosting: "visto por dentro, na hospedagem",
  database: "visto por dentro, no banco",
} as const satisfies Record<CheckSource, string>;

interface FindingScreenProps {
  readonly analysisId: string;
  readonly appId?: string | undefined;
  readonly located: LocatedFinding;
}

/** Resolver: o que é o problema, por que importa e como corrigir. */
export function FindingScreen({ analysisId, appId, located }: FindingScreenProps): ReactElement {
  const { finding, position, total } = located;

  return (
    <article className="flex w-full max-w-[720px] flex-col gap-6">
      <BackLink href={analysisPath(analysisId)} label="Voltar ao resultado" />
      <p className="flex items-center gap-2 text-small text-muted-foreground">
        <SeverityIndicator severity={finding.severity} />
        <span>
          · problema {position} de {total} · {SOURCE_LABELS[finding.source]}
        </span>
      </p>
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">{finding.title}</h1>
      <p className="text-body-lg">{finding.guide.explanation}</p>
      <FixInstructions key={`instructions-${finding.id}`} guide={finding.guide} />
      <RecheckPanel
        key={`recheck-${finding.id}`}
        analysisId={analysisId}
        appId={appId}
        fixedConfirmation={finding.guide.fixedConfirmation}
        nextFinding={located.nextFinding}
      />
    </article>
  );
}
