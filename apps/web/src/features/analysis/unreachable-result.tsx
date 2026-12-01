import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import type { UnreachableAnalysis } from "./analysis";

const POSSIBLE_REASONS = [
  "O app está fora do ar agora",
  "O endereço foi digitado errado",
  "O app bloqueia visitantes automáticos",
] as const;

interface UnreachableResultProps {
  readonly analysis: UnreachableAnalysis;
  readonly onCheckAgain: () => void;
}

/** Quando o app não abre, explica os motivos mais comuns e oferece tentar de novo. */
export function UnreachableResult({
  analysis,
  onCheckAgain,
}: UnreachableResultProps): ReactElement {
  return (
    <section className="flex flex-col gap-6" role="alert">
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">
        Não conseguimos abrir {analysis.appAddress}
      </h1>
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-6">
        <p>Pode ser uma destas coisas:</p>
        <ul className="list-disc pl-6 text-muted-foreground">
          {POSSIBLE_REASONS.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
      <div className="flex gap-3">
        <Button onClick={onCheckAgain}>Tentar de novo</Button>
        <Button asChild variant="secondary">
          <Link href={ROUTES.home}>Corrigir endereço</Link>
        </Button>
      </div>
    </section>
  );
}
