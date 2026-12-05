import type { ReactElement } from "react";

import { ExampleLink } from "./example-link";

/** Apresenta a integração planejada sem instruções de instalação fictícias. */
export function AssistantCheck(): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-semibold">Assistentes de IA e terminal — em breve</h2>
      <p className="text-muted-foreground">
        Essas integrações ainda não estão disponíveis. Por enquanto, verifique pelo link ou conecte
        uma plataforma.
      </p>
      <ExampleLink>Ver demonstração fictícia →</ExampleLink>
    </div>
  );
}
