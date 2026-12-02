/** Os tipos de tecnologia que o Leakd reconhece num app. */
export const TECHNOLOGY_KINDS = [
  "database",
  "storage",
  "hosting",
  "network",
  "framework",
  "server",
  "content-management",
  "authentication",
  "payments",
  "analytics",
  "monitoring",
] as const;

export type TechnologyKind = (typeof TECHNOLOGY_KINDS)[number];

export interface Technology {
  /** Identificador estável, usado pelos módulos, como "supabase". */
  readonly id: string;
  /** O nome que a pessoa vê, como "Supabase". */
  readonly name: string;
  readonly kind: TechnologyKind;
}
