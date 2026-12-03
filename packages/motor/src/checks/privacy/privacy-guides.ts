import type { GuideBook } from "../../guide/fix-guide";
import { askAssistant } from "../../guide/fix-guide";
import { PRIVACY_PROBLEMS as PROBLEMS } from "./privacy-problems";

export const PRIVACY_GUIDES: GuideBook = {
  [PROBLEMS.noPrivacyPolicy.id]: {
    explanation:
      "A LGPD pede que o app explique, de forma clara e fácil de achar, quais dados pessoais coleta, para quê, com quem compartilha e como a pessoa pode pedir para ver ou apagar os dados. Sem isso, o app fica fora da lei e perde a confiança de quem usa.",
    aiInstruction: askAssistant(
      "Meu app não tem política de privacidade. Crie uma página /privacidade em português simples dizendo quais dados o app coleta, para quê, com quem compartilha, por quanto tempo guarda, os direitos da pessoa pela LGPD e o contato do encarregado, e coloque um link para ela no rodapé de todas as páginas.",
    ),
    manualIntroduction:
      "Crie uma página com a política e coloque o link no rodapé de todas as páginas. O link pode ser assim:",
    manualCode: '<a href="/privacidade">Política de privacidade</a>',
    fixedConfirmation:
      "O rodapé do app tem um link para a política de privacidade, e a página abre.",
  },
  [PROBLEMS.noDataOfficer.id]: (finding) => ({
    explanation: `A política de privacidade (${finding.location ?? "do app"}) não diz quem é o encarregado pelos dados pessoais nem como falar com ele. A LGPD (art. 41) pede que esse contato esteja publicado de forma clara.`,
    aiInstruction: askAssistant(
      `Na política de privacidade do meu app (${finding.location ?? "página de privacidade"}), adicione uma seção "Encarregado pelos dados pessoais" com o nome (pode ser da empresa) e um e-mail de contato para pedidos sobre dados pessoais.`,
    ),
    manualIntroduction: "Adicione uma seção como esta na política de privacidade:",
    manualCode:
      "<h2>Encarregado pelos dados pessoais</h2>\n<p>Para pedidos sobre os seus dados, fale com o encarregado: privacidade@seudominio.com.br</p>",
    fixedConfirmation: "A política de privacidade mostra o nome e o contato do encarregado.",
  }),
  [PROBLEMS.trackersWithoutConsent.id]: (finding) => ({
    explanation: `O app liga rastreadores de visitas (${finding.evidence ?? "de terceiros"}) assim que a página abre, antes de a pessoa aceitar. Pela LGPD e pelo guia de cookies da ANPD, rastreadores que não são essenciais só podem ligar depois do aceite.`,
    aiInstruction: askAssistant(
      `Meu app liga ${finding.evidence ?? "rastreadores"} antes de a pessoa aceitar. Adicione um aviso de cookies com "Aceitar" e "Recusar", só carregue esses rastreadores depois do aceite e guarde a escolha da pessoa. Se usar o Google Analytics, use o modo de consentimento do Google começando com tudo negado.`,
    ),
    manualIntroduction:
      "Use uma ferramenta de consentimento (como CookieYes ou Cookiebot) ou o modo de consentimento do Google, começando com tudo negado, antes do código do rastreador:",
    manualCode:
      "gtag('consent', 'default', {\n  ad_storage: 'denied',\n  analytics_storage: 'denied',\n  ad_user_data: 'denied',\n  ad_personalization: 'denied'\n});",
    fixedConfirmation:
      'Ao abrir o app pela primeira vez, nenhum rastreador liga até a pessoa clicar em "Aceitar".',
  }),
};
