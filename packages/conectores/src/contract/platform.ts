import type { InsideSourceKind } from "@leakd/motor";

/** As plataformas que o Leakd sabe ler. Plataforma nova entra aqui e ganha um conector. */
export const PLATFORM_IDS = ["github", "vercel", "supabase"] as const;

export type PlatformId = (typeof PLATFORM_IDS)[number];

/** O que cada plataforma lê do app: o código, a hospedagem ou o banco. */
export const PLATFORM_READS = {
  github: "code",
  vercel: "hosting",
  supabase: "database",
} as const satisfies Record<PlatformId, InsideSourceKind>;

export function isPlatformId(value: string): value is PlatformId {
  return (PLATFORM_IDS as readonly string[]).includes(value);
}
