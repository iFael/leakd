import type { Finding } from "../../finding/finding";
import type { FixGuide } from "../../guide/fix-guide";
import { askAssistant } from "../../guide/fix-guide";

export function describeAdminAreaFix(finding: Finding): FixGuide {
  const page = finding.location ?? "a área de administração";
  return {
    explanation: `Abrimos ${page} num navegador, sem fazer login, e a área de administração apareceu. Qualquer pessoa que descobrir esse endereço consegue ver e, muitas vezes, mudar o que só quem cuida do app deveria.`,
    aiInstruction: askAssistant(
      `No meu app, a página ${page} abre sem login. Proteja toda a área de administração no servidor: quem não entrou deve ir para a tela de login, e quem entrou mas não é administrador deve receber acesso negado. Esconder o link ou checar só no navegador não basta: confira também as rotas da API que essa área usa.`,
    ),
    manualIntroduction:
      "Proteja a área no servidor, antes de mostrar qualquer coisa. Por exemplo, num app Next.js, no começo da página de administração:",
    manualCode:
      'const user = await getUser();\nif (!user) redirect("/entrar");\nif (!user.isAdmin) notFound();',
    fixedConfirmation: `Ao abrir ${page} sem login, o app leva para a tela de entrar ou nega o acesso.`,
  };
}
