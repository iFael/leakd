import { Button } from "@leakd/interface";
import Link from "next/link";
import type { ReactElement } from "react";

import { PLATFORM_NAMES } from "@/features/connections/platform-names";
import { BackLink } from "@/shared/back-link/back-link";
import { platformWords } from "@/shared/platforms/platform-words";
import { ROUTES } from "@/shared/routes/routes";

import type { PlatformProjects } from "./load-platform-projects";
import { ProjectPicker } from "./project-picker";

interface PlatformProjectsScreenProps {
  readonly loaded: Exclude<PlatformProjects, { status: "not-found" }>;
}

/** Depois de ligar a conta: a pessoa diz de qual app é cada projeto. */
export function PlatformProjectsScreen({ loaded }: PlatformProjectsScreenProps): ReactElement {
  return (
    <section className="flex w-full max-w-[640px] flex-col gap-6">
      <BackLink href={ROUTES.settings} />
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Escolher o projeto</h1>
      <ProjectsContent loaded={loaded} />
    </section>
  );
}

function ProjectsContent({ loaded }: PlatformProjectsScreenProps): ReactElement {
  if (loaded.status === "revoked") {
    return (
      <p role="alert" className="text-body-lg">
        O acesso do Leakd foi tirado na plataforma. Desligue a conta em Configurações e ligue de
        novo.
      </p>
    );
  }
  if (loaded.status === "unavailable") {
    return (
      <p role="alert" className="text-body-lg">
        Não conseguimos ler os projetos agora. Atualize a página daqui a pouco.
      </p>
    );
  }
  const platform = PLATFORM_NAMES[loaded.connection.platform];
  if (loaded.apps.length === 0 || loaded.projects.length === 0) {
    return <NothingToLink platform={platform} hasApps={loaded.apps.length > 0} />;
  }
  return (
    <>
      <p className="text-body-lg">
        Conta {platformWords(platform).at} ligada ({loaded.connection.accountLabel}). Qual projeto é
        de qual app?
      </p>
      <ProjectPicker
        connectionId={loaded.connection.id}
        projects={loaded.projects}
        apps={loaded.apps}
      />
    </>
  );
}

function NothingToLink({
  platform,
  hasApps,
}: {
  readonly platform: string;
  readonly hasApps: boolean;
}): ReactElement {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-body-lg">
        {hasApps
          ? `Nenhum projeto liberado ${platformWords(platform).at}. Escolha pelo menos um ao instalar o Leakd lá.`
          : `Conta ${platformWords(platform).at} ligada. Agora adicione o endereço do seu app para escolher de qual projeto ele é.`}
      </p>
      {!hasApps && (
        <Button asChild>
          <Link href={ROUTES.home}>Adicionar meu app</Link>
        </Button>
      )}
    </div>
  );
}
