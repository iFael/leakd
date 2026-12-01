export type PlanId = "starter" | "business" | "freelancer";

export interface Plan {
  readonly id: PlanId;
  readonly name: string;
  /** Preço por mês. Os valores ainda estão em definição (Etapa 6). */
  readonly price: string;
  readonly description: string;
  readonly features: readonly string[];
  readonly isHighlighted: boolean;
}

export const PRICE_TO_BE_DEFINED = "Valor em definição";

const STARTER_PLAN: Plan = {
  id: "starter",
  name: "Inicial",
  price: "R$ 0",
  description: "Para conhecer o Leakd.",
  features: [
    "Uma análise completa por projeto",
    "Nota e problemas em palavras simples",
    "Instruções para corrigir",
  ],
  isHighlighted: false,
};

export const PLANS: readonly Plan[] = [
  STARTER_PLAN,
  {
    id: "business",
    name: "Negócio",
    price: PRICE_TO_BE_DEFINED,
    description: "Para quem tem um app no ar.",
    features: [
      "Nova verificação a cada atualização",
      "Alertas por e-mail e WhatsApp",
      "Correção guiada de cada problema",
      "Selo de app verificado",
    ],
    isHighlighted: true,
  },
  {
    id: "freelancer",
    name: "Freelancer",
    price: PRICE_TO_BE_DEFINED,
    description: "Para quem cria apps para clientes.",
    features: [
      "Vários projetos",
      "Relatório com a sua marca",
      "Selo para cada projeto",
      "Tudo do plano Negócio",
    ],
    isHighlighted: false,
  },
];

/** Enquanto os valores não são definidos, o preço não vem com "por mês". */
export function isPriceDefined(plan: Plan): boolean {
  return plan.price !== PRICE_TO_BE_DEFINED;
}

/** Por enquanto todo mundo está no plano gratuito. */
export const CURRENT_PLAN: Plan = STARTER_PLAN;
