/** Código de exemplo. Na Etapa 5 cada app recebe o seu. */
export const EXAMPLE_VERIFICATION_CODE = "lkd-8F3K-29QD";

export type OwnershipMethodId = "metaTag" | "dnsRecord" | "hosting";

export interface OwnershipMethod {
  readonly id: OwnershipMethodId;
  readonly label: string;
  readonly instruction: string;
  readonly textToCopy: string;
  readonly tip: string;
}

/** Os jeitos de provar que o app é seu, do mais simples ao mais técnico. */
export const OWNERSHIP_METHODS: readonly OwnershipMethod[] = [
  {
    id: "metaTag",
    label: "Código no site",
    instruction: "Cole esta linha dentro do <head> da página inicial do seu app e publique.",
    textToCopy: `<meta name="leakd-verificacao" content="${EXAMPLE_VERIFICATION_CODE}">`,
    tip: 'Fez o app com IA? Peça ao seu assistente: "coloque esta linha no head da página inicial".',
  },
  {
    id: "dnsRecord",
    label: "Registro no domínio",
    instruction:
      "No painel onde você comprou o domínio, crie um registro do tipo TXT com este valor.",
    textToCopy: `leakd-verificacao=${EXAMPLE_VERIFICATION_CODE}`,
    tip: "Pode levar alguns minutos para valer depois de salvar.",
  },
  {
    id: "hosting",
    label: "Pela hospedagem",
    instruction:
      "Se o app está na Vercel, Netlify ou outra hospedagem, conecte a conta e a gente confirma sozinho.",
    textToCopy: "Conectar hospedagem → escolher o projeto",
    tip: "Só pedimos permissão de leitura.",
  },
];
