export interface PlatformProject {
  readonly name: string;
  readonly details: string;
}

/** Projetos de exemplo. Na Etapa 5 a lista vem da conta conectada. */
export const EXAMPLE_PROJECTS: readonly PlatformProject[] = [
  { name: "minha-conta/meuapp", details: "Atualizado há 2 horas · TypeScript" },
  { name: "minha-conta/agenda-pro", details: "Atualizado ontem · JavaScript" },
  { name: "minha-conta/loja-da-ana", details: "Atualizado há 3 dias · TypeScript" },
  { name: "minha-conta/portfolio", details: "Atualizado há 2 meses · HTML" },
  { name: "minha-conta/api-pedidos", details: "Atualizado há 4 meses · Python" },
];

/** O nome curto do projeto, sem a conta na frente. */
export function shortProjectName(project: PlatformProject): string {
  return project.name.slice(project.name.lastIndexOf("/") + 1);
}
