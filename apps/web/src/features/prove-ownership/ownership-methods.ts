import { ownershipDnsRecord, ownershipMetaTag } from "@leakd/motor";
import type { SiteOwnershipMethod as ProofMethod } from "@leakd/motor";

import { connectPlatformPath } from "@/shared/routes/routes";

export type OwnershipMethodId = "metaTag" | "dnsRecord" | "hosting";

export interface OwnershipMethod {
  readonly id: OwnershipMethodId;
  readonly label: string;
  readonly instruction: string;
  /** O que a pessoa copia. Vazio quando o jeito ainda não está disponível. */
  readonly textToCopy?: string;
  readonly tip: string;
  /** Como o motor confere este jeito. Vazio quando a prova não é conferida nesta tela. */
  readonly proofMethod?: ProofMethod;
  /** Para onde a pessoa vai fazer a prova, quando ela acontece em outra tela. */
  readonly action?: { readonly href: string; readonly label: string };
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
        "Se o app está na Vercel, conecte a sua conta e escolha o projeto dele. Se o endereço do app estiver no projeto, a gente confirma sozinho, sem colar nada.",
      tip: "Por enquanto, só a Vercel. Em outra hospedagem, use o código no site ou o registro no domínio.",
      action: { href: connectPlatformPath("Vercel"), label: "Conectar a Vercel" },
    },
  ];
}
