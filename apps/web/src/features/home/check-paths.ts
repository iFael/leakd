export type CheckPathId = "link" | "platform" | "assistant";

export interface CheckPath {
  readonly id: CheckPathId;
  readonly title: string;
  readonly description: string;
}

/** Os três jeitos de verificar um app, na ordem em que aparecem. */
export const CHECK_PATHS: readonly CheckPath[] = [
  { id: "link", title: "Colar o link", description: "Para o app que já está no ar." },
  {
    id: "platform",
    title: "Conectar onde está o código",
    description: "GitHub, Vercel e Supabase.",
  },
  {
    id: "assistant",
    title: "No seu assistente de IA",
    description: "Em breve · veja uma demonstração.",
  },
];
