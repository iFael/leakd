import { z } from "zod";

const environmentSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url({ protocol: /^https?$/ }),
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
});
