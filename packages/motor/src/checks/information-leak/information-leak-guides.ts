import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { INFORMATION_LEAK_PROBLEMS as PROBLEMS } from "./information-leak-problems";

const GUIDES: GuideBook = {
  [PROBLEMS.serverVersion.id]: (finding): FixGuide => ({
    explanation: `O cabeçalho ${finding.location ?? "do servidor"} conta qual programa e qual versão rodam no seu servidor. Com isso, um invasor procura direto as falhas conhecidas dessa versão.`,
    aiInstruction: askAssistant(
      `O cabeçalho "${finding.location ?? "Server"}" das respostas do meu site mostra o programa e a versão do servidor. Configure o servidor e o framework para não enviar a versão nesse cabeçalho.`,
    ),
    manualIntroduction: "Desligue o envio da versão. Exemplos para nginx, Apache, PHP e Express:",
    manualCode:
      '# nginx\nserver_tokens off;\n\n# Apache\nServerTokens Prod\nServerSignature Off\n\n# PHP (php.ini)\nexpose_php = Off\n\n// Express\napp.disable("x-powered-by");',
    fixedConfirmation: "Os cabeçalhos das respostas não mostram mais número de versão.",
  }),
  [PROBLEMS.errorDetails.id]: (finding): FixGuide => ({
    explanation: `Quando dá erro, o app mostra detalhes internos, como trechos do código, caminhos de arquivos ou mensagens do banco (vimos isso em ${finding.location ?? "uma página de erro"}). Isso ajuda um invasor a entender como o app funciona por dentro.`,
    aiInstruction: askAssistant(
      "As páginas de erro do meu app mostram detalhes internos (pilha de chamadas, caminhos de arquivos ou erros do banco). Configure o app para mostrar só uma mensagem simples de erro para quem usa e guardar os detalhes apenas no registro do servidor.",
    ),
    manualIntroduction:
      "Mostre uma mensagem simples para quem usa e guarde o detalhe só no registro do servidor. Exemplo em Express:",
    manualCode:
      'app.use((erro, req, res, next) => {\n  console.error(erro);\n  res.status(500).send("Algo deu errado. Tente de novo.");\n});',
    fixedConfirmation: "As páginas de erro mostram só uma mensagem simples, sem detalhes internos.",
  }),
};

export function describeInformationLeakFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
