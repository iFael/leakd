"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { CommandBox } from "@/shared/command-box/command-box";
import { SegmentedControl } from "@/shared/segmented-control/segmented-control";

import { AssistantSetup } from "./assistant-setup";
import { TERMINAL_COMMAND } from "./assistants";
import { ExampleLink } from "./example-link";

type AssistantMode = "assistant" | "terminal";

const MODES = [
  { id: "assistant", label: "No assistente de IA" },
  { id: "terminal", label: "No terminal" },
] as const;

/** Caminho 3: verificar de dentro do assistente de IA ou do terminal. */
export function AssistantCheck(): ReactElement {
  const [mode, setMode] = useState<AssistantMode>("assistant");

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Onde você quer usar o Leakd"
        options={MODES}
        selectedId={mode}
        onSelect={setMode}
      />
      {mode === "assistant" ? <AssistantSetup /> : <TerminalSetup />}
    </div>
  );
}

function TerminalSetup(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-small text-muted-foreground">
        Para quem prefere o terminal. A análise roda no seu computador e o código não sai dele. Só o
        resultado vem para cá.
      </p>
      <CommandBox text={TERMINAL_COMMAND} prefix="$ " description="o comando do terminal" />
      <p className="text-small text-muted-foreground">
        Rode dentro da pasta do projeto. Precisa do Node instalado. Se o app estiver rodando no seu
        computador, ele é testado também.
      </p>
      <ExampleLink>Ver um exemplo do resultado →</ExampleLink>
    </div>
  );
}
