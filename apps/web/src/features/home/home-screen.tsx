"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { AssistantCheck } from "./assistant-check";
import type { CheckPathId } from "./check-paths";
import { LinkCheck } from "./link-check";
import { PathPicker } from "./path-picker";
import { PlatformCheck } from "./platform-check";

const PANELS: Readonly<Record<CheckPathId, () => ReactElement>> = {
  link: LinkCheck,
  platform: PlatformCheck,
  assistant: AssistantCheck,
};

/** Início: a pessoa escolhe como quer verificar o app. */
export function HomeScreen(): ReactElement {
  const [selectedPath, setSelectedPath] = useState<CheckPathId>("link");
  const Panel = PANELS[selectedPath];

  return (
    <div className="flex w-full max-w-[820px] flex-col gap-8">
      <header>
        <h1 className="text-display font-extrabold tracking-[-0.03em]">Seu app está seguro?</h1>
        <p className="mt-3 max-w-[600px] text-body-lg text-muted-foreground">
          Escolha como você quer verificar. Em todos os caminhos você recebe a nota, os problemas e
          como resolver.
        </p>
      </header>
      <PathPicker selectedPath={selectedPath} onSelect={setSelectedPath} />
      <div className="border-t border-border pt-8">
        <Panel />
      </div>
    </div>
  );
}
