"use client";

import { Button, FOCUS_RING, cn } from "@leakd/interface";
import { useState } from "react";
import type { ReactElement } from "react";

import { CommandBox } from "@/shared/command-box/command-box";

import { ASSISTANTS } from "./assistants";
import type { Assistant } from "./assistants";
import { ExampleLink } from "./example-link";

const [DEFAULT_ASSISTANT] = ASSISTANTS;

const ASSISTANT_CLASSES = cn(
  "cursor-pointer rounded-full border border-border px-4 py-2",
  "text-small font-semibold text-muted-foreground",
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
  FOCUS_RING,
);

/** Passo a passo para ligar o Leakd ao assistente de IA escolhido. */
export function AssistantSetup(): ReactElement {
  const [selected, setSelected] = useState<Assistant | undefined>(DEFAULT_ASSISTANT);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-semibold">Qual você usa?</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Assistentes de IA">
        {ASSISTANTS.map((assistant) => (
          <button
            key={assistant.id}
            type="button"
            className={ASSISTANT_CLASSES}
            aria-pressed={assistant.id === selected?.id}
            onClick={() => {
              setSelected(assistant);
            }}
          >
            {assistant.name}
          </button>
        ))}
      </div>
      {selected && <AssistantSteps assistant={selected} />}
      <ExampleLink>Ver como fica no assistente →</ExampleLink>
    </div>
  );
}

function AssistantSteps({ assistant }: { readonly assistant: Assistant }): ReactElement {
  return (
    <ol className="flex list-decimal flex-col gap-4 rounded-lg border border-border py-6 pr-6 pl-12 [&>li>*]:mt-3">
      <li>
        {assistant.firstStep}
        {assistant.textToCopy && (
          <CommandBox text={assistant.textToCopy} description={`o comando do ${assistant.name}`} />
        )}
        {assistant.oneClickLabel && (
          <Button variant="secondary" disabled>
            {assistant.oneClickLabel} (em breve)
          </Button>
        )}
      </li>
      <li>Entre na sua conta do Leakd quando o navegador abrir.</li>
      <li>
        No chat, escreva:{" "}
        <q className="text-primary">verifica a segurança do meu app com o Leakd</q>
      </li>
    </ol>
  );
}
