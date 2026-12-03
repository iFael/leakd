import type { Finding } from "../../finding/finding";
import type { FixGuide } from "../../guide/fix-guide";
import { askAssistant } from "../../guide/fix-guide";

function projectOf(finding: Finding): string {
  return finding.location ?? "o projeto do app";
}

export function describePublicSourceFix(finding: Finding): FixGuide {
  const project = projectOf(finding);
  return {
    explanation: `Na hospedagem, ${project} deixa qualquer pessoa abrir o código enviado e os registros de montagem do app. Esses registros costumam mostrar nomes de arquivos, caminhos internos e, às vezes, valores que deveriam ficar só no servidor.`,
    aiInstruction: askAssistant(
      `O projeto ${project} na Vercel deixa o código e os registros de montagem abertos para qualquer pessoa. Explique como ligar a proteção do código e dos registros nas configurações de segurança do projeto e confira se nenhum registro de montagem antigo mostra chaves ou senhas.`,
    ),
    manualIntroduction: `Na Vercel, abra ${project}, entre em Settings e depois em Security. Ligue a opção abaixo e salve:`,
    manualCode: "Build Logs and Source Protection: ligado (Enabled)",
    fixedConfirmation:
      "Só quem faz parte da conta consegue ver o código e os registros de montagem do app.",
  };
}

export function describeOpenPreviewsFix(finding: Finding): FixGuide {
  const project = projectOf(finding);
  return {
    explanation: `Na hospedagem, as versões de teste de ${project} abrem para qualquer pessoa que tenha o endereço. Elas costumam ter funções ainda não prontas, dados de teste e menos cuidado com segurança do que o app no ar.`,
    aiInstruction: askAssistant(
      `As versões de teste (prévias) do projeto ${project} na Vercel abrem sem login. Explique como ligar a proteção de acesso às prévias nas configurações do projeto, sem bloquear o endereço principal do app.`,
    ),
    manualIntroduction: `Na Vercel, abra ${project}, entre em Settings e depois em Deployment Protection. Ligue a proteção abaixo e salve:`,
    manualCode: "Vercel Authentication: ligado, em Standard Protection",
    fixedConfirmation:
      "As versões de teste só abrem para quem entra com a conta, e o app principal continua aberto para todos.",
  };
}
