import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { BROWSER_PROTECTION_PROBLEMS as PROBLEMS } from "./browser-protection-problems";

function headerGuide(header: string, why: string, confirmation: string): FixGuide {
  return {
    explanation: why,
    aiInstruction: askAssistant(
      `Adicione o cabeçalho de segurança "${header}" em todas as respostas de páginas do meu site, pela configuração da hospedagem ou do framework.`,
    ),
    manualIntroduction:
      'Adicione este cabeçalho nas respostas do site. Na Vercel, por exemplo, vai no vercel.json, em "headers"; em servidor próprio, na configuração do nginx ou do Apache:',
    manualCode: header,
    fixedConfirmation: confirmation,
  };
}

const GUIDES: GuideBook = {
  [PROBLEMS.noFrameProtection.id]: headerGuide(
    "Content-Security-Policy: frame-ancestors 'self'",
    "Outro site consegue abrir o seu dentro de uma moldura invisível e enganar a pessoa para clicar em botões do seu app sem perceber (por exemplo, confirmar uma compra ou apagar a conta).",
    "As respostas do site trazem frame-ancestors na Content-Security-Policy (ou X-Frame-Options: DENY).",
  ),
  [PROBLEMS.noContentSecurityPolicy.id]: {
    explanation:
      "O seu site não diz ao navegador de onde podem vir os scripts. Se alguém conseguir colocar um script malicioso numa página (por um comentário ou formulário, por exemplo), o navegador roda sem questionar.",
    aiInstruction: askAssistant(
      "Meu site não tem o cabeçalho Content-Security-Policy. Crie uma política que permita só os scripts, estilos e conexões que o app realmente usa, teste primeiro em modo Content-Security-Policy-Report-Only para não quebrar nada e depois ative.",
    ),
    manualIntroduction:
      "Comece com uma política simples e vá liberando só o que o app usa. Teste antes com Content-Security-Policy-Report-Only:",
    manualCode:
      "Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
    fixedConfirmation: "As respostas do site trazem o cabeçalho Content-Security-Policy.",
  },
  [PROBLEMS.noContentTypeProtection.id]: headerGuide(
    "X-Content-Type-Options: nosniff",
    "Sem esse aviso, o navegador tenta adivinhar o tipo dos arquivos. Um arquivo enviado por alguém (como uma imagem) pode acabar rodando como script no seu site.",
    "As respostas do site trazem X-Content-Type-Options: nosniff.",
  ),
  [PROBLEMS.weakReferrerPolicy.id]: headerGuide(
    "Referrer-Policy: strict-origin-when-cross-origin",
    "Quando alguém clica num link para outro site, o endereço completo da página de onde saiu vai junto, inclusive códigos e informações que estejam no endereço (como o código de um pedido ou de recuperação de senha).",
    "O cabeçalho Referrer-Policy das respostas é strict-origin-when-cross-origin.",
  ),
};

export function describeBrowserProtectionFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
