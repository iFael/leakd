import { z } from "zod";

const environmentSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url({ protocol: /^https?$/ }),
  // Endereço do projeto no Supabase. Pode ser http só no banco local de testes.
  NEXT_PUBLIC_SUPABASE_URL: z.url({ protocol: /^https?$/ }),
  // Chave pública ("publishable"): feita para ir ao navegador; a trava fica no banco.
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().startsWith("sb_publishable_"),
  // Chave do site do anti-robô (Cloudflare Turnstile): pública, vai ao navegador.
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
});

export type Environment = z.infer<typeof environmentSchema>;

type EnvironmentSource = Readonly<Record<string, string | undefined>>;

export function parseEnvironment(source: EnvironmentSource): Environment {
  const result = environmentSchema.safeParse(source);
  if (result.success) {
    return result.data;
  }
  const problems = result.error.issues.map(
    (issue) => `- ${issue.path.join(".")}: ${issue.message}`,
  );
  throw new Error(
    ["Configuração inválida. Confira o arquivo .env.example.", ...problems].join("\n"),
  );
}

// O Next só embute variáveis NEXT_PUBLIC_ quando são lidas pelo nome completo.
export const environment: Environment = parseEnvironment({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
});
