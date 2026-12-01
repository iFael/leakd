"use client";

import { Button } from "@leakd/interface";
import { useState } from "react";
import type { ReactElement } from "react";

interface PassedChecksProps {
  readonly checks: readonly string[];
}

/** O que já está certo no app, escondido até a pessoa pedir para ver. */
export function PassedChecks({ checks }: PassedChecksProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="link"
        className="self-start text-body font-normal"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        {isOpen
          ? "Esconder o que está certo"
          : `Ver o que já está certo (${String(checks.length)})`}
      </Button>
      {isOpen && (
        <ul className="list-disc pl-6 text-muted-foreground">
          {checks.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
