"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { AssistantCheck } from "./assistant-check";
import type { CheckPathId } from "./check-paths";
import styles from "./home-screen.module.css";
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
    <div className={styles.screen}>
      <header>
        <h1 className={styles.title}>Seu app está seguro?</h1>
        <p className={styles.subtitle}>
          Escolha como você quer verificar. Em todos os caminhos você recebe a nota, os problemas e
          como resolver.
        </p>
      </header>
      <PathPicker selectedPath={selectedPath} onSelect={setSelectedPath} />
      <div className={styles.panel}>
        <Panel />
      </div>
    </div>
  );
}
