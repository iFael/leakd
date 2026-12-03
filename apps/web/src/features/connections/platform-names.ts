import type { ConnectedPlatform } from "@leakd/dados";

/** O nome de cada plataforma, como a pessoa conhece. */
export const PLATFORM_NAMES = {
  github: "GitHub",
  vercel: "Vercel",
  supabase: "Supabase",
} as const satisfies Record<ConnectedPlatform, string>;
