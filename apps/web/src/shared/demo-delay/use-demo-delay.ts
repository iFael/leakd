"use client";

import { useEffect, useState } from "react";

export type DemoDelayState = "idle" | "waiting" | "done";

/**
 * Simula uma espera (conferir, testar, autorizar) enquanto não existe o serviço de verdade.
 * Some quando cada tela passar a falar com o motor e os conectores (Etapas 3 a 5).
 */
export function useDemoDelay(durationInMs: number): {
  readonly state: DemoDelayState;
  readonly start: () => void;
} {
  const [state, setState] = useState<DemoDelayState>("idle");

  useEffect(() => {
    if (state !== "waiting") {
      return;
    }
    const timer = setTimeout(() => {
      setState("done");
    }, durationInMs);
    return () => {
      clearTimeout(timer);
    };
  }, [state, durationInMs]);

  return {
    state,
    start: () => {
      setState("waiting");
    },
  };
}
