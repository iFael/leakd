"use client";

import { Button } from "@leakd/interface";
import { useState } from "react";
import type { ReactElement } from "react";

import type { FixGuide } from "@/features/analysis/analysis";
import { CopyButton } from "@/shared/copy-button/copy-button";

interface FixInstructionsProps {
  readonly guide: FixGuide;
}

/** A instrução pronta para a IA e, se a pessoa quiser, o passo a passo manual. */
export function FixInstructions({ guide }: FixInstructionsProps): ReactElement {
  const [isManualOpen, setIsManualOpen] = useState(false);

  return (
    <section
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6"
      aria-labelledby="como-resolver"
    >
      <h2 id="como-resolver" className="text-h3 font-bold">
        Como resolver
      </h2>
      <p className="text-small text-muted-foreground">
        Fez o app com IA? Copie a instrução abaixo e cole no seu assistente.
      </p>
      <div className="flex items-start gap-4 rounded-md border border-border bg-background p-4">
        <p className="flex-1">{guide.aiInstruction}</p>
        <CopyButton text={guide.aiInstruction} description="a instrução para a IA" />
      </div>
      <Button
        variant="link"
        className="self-start text-body font-normal"
        aria-expanded={isManualOpen}
        onClick={() => {
          setIsManualOpen(!isManualOpen);
        }}
      >
        {isManualOpen
          ? "Esconder o passo a passo"
          : "Prefere fazer você mesmo? Ver o passo a passo"}
      </Button>
      {isManualOpen && (
        <div className="flex flex-col gap-3">
          <p className="text-small text-muted-foreground">{guide.manualIntroduction}</p>
          <pre className="overflow-x-auto rounded-md bg-background p-4 font-mono text-code">
            <code>{guide.manualCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
