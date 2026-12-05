"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { AssistantCheck } from "./assistant-check";
import type { CheckPathId } from "./check-paths";
import { LinkCheck } from "./link-check";
import { PathPicker } from "./path-picker";
import { PlatformCheck } from "./platform-check";

/** Início: a pessoa escolhe como quer verificar o app. */
export function HomeScreen({
  availablePlatforms,
}: {
  readonly availablePlatforms: readonly string[];
}): ReactElement {
  const [selectedPath, setSelectedPath] = useState<CheckPathId>("link");

  return (
    <div className="flex w-full max-w-[820px] flex-col gap-8">
      <header>
        <h1 className="text-display font-extrabold tracking-[-0.03em]">Seu app está seguro?</h1>
        <p className="mt-3 max-w-[600px] text-body-lg text-muted-foreground">
          Verifique pelo link ou pelas plataformas disponíveis. Receba a nota, os problemas e como
          resolver.
        </p>
      </header>
      <PathPicker selectedPath={selectedPath} onSelect={setSelectedPath} />
      <div className="border-t border-border pt-8">
        {selectedPath === "link" && <LinkCheck />}
        {selectedPath === "platform" && <PlatformCheck availablePlatforms={availablePlatforms} />}
        {selectedPath === "assistant" && <AssistantCheck />}
      </div>
    </div>
  );
}
