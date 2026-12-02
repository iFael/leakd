import { ownershipDnsRecord, ownershipMetaTag } from "@leakd/motor";
import type { OwnershipMethod as ProofMethod } from "@leakd/motor";

export type OwnershipMethodId = "metaTag" | "dnsRecord" | "hosting";

export interface OwnershipMethod {
  readonly id: OwnershipMethodId;
  readonly label: string;
  readonly instruction: string;
  /** O que a pessoa copia. Vazio quando o jeito ainda não está disponível. */
  readonly textToCopy?: string;
  readonly tip: string;
  /** Como o motor confere este jeito. Vazio quando ainda não dá para conferir. */
  readonly proofMethod?: ProofMethod;
}

/** Os jeitos de provar que o app é seu, do mais simples ao mais técnico, com o código do app. */
export function ownershipMethods(token: string, hostname: string): readonly OwnershipMethod[] {
  const dnsRecord = ownershipDnsRecord(token, hostname);
  return [
    {
      id: "metaTag",
      label: "Código no site",
      instruction: "Cole esta linha dentro do <head> da página inicial do seu app e publique.",
      textToCopy: ownershipMetaTag(token),
      tip: 'Fez o app com IA? Peça ao seu assistente: "coloque esta linha no head da página inicial".',
      proofMethod: "meta-tag",
    },
    {
      id: "dnsRecord",
      label: "Registro no domínio",
      instruction: `No painel onde você comprou o domínio, crie um registro do tipo TXT com o nome ${dnsRecord.name} e este valor.`,
      textToCopy: dnsRecord.value,
      tip: "Se o painel completa o domínio sozinho, digite só o começo do nome. Pode levar alguns minutos para valer depois de salvar.",
      proofMethod: "dns-txt",
    },
    {
      id: "hosting",
      label: "Pela hospedagem",
      instruction:
        "Em breve: se o app está na Vercel, Netlify ou outra hospedagem, você vai poder conectar a conta e a gente confirma sozinho.",
      tip: "Por enquanto, use o código no site ou o registro no domínio.",
    },
  ];
}
