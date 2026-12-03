import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { CLIENT_SECRETS_PROBLEMS as PROBLEMS } from "./client-secrets-problems";
import type { SecretKind } from "./secret-catalog";

/** Onde trocar cada tipo de chave, em palavras simples. */
export const WHERE_TO_REPLACE: Readonly<Record<SecretKind, string>> = {
  payment: "no painel do seu meio de pagamento",
  cloud: "no painel da sua nuvem (como a AWS)",
  database: "no painel do seu banco de dados",
  "private-key": "gerando um novo par de chaves e cancelando o antigo onde ele é aceito",
  "code-hosting": "nas configurações da sua conta no GitHub ou no GitLab",
  ai: "no painel do serviço de inteligência artificial",
  email: "no painel do serviço de envio de e-mail",
  messaging: "apagando o robô ou o webhook no Slack, Discord ou Telegram e criando outro",
};

function guideFor(kind: SecretKind): (finding: Finding) => FixGuide {
  return (finding) => {
    const place = finding.location ?? "o código do site";
    return {
      explanation: `Uma chave que devia ficar só no servidor está escrita em ${place}, que vai para o navegador de quem abre o site. Qualquer pessoa consegue copiar e usar essa chave em seu nome.`,
      aiInstruction: askAssistant(
        `Em ${place} existe uma chave secreta escrita no código que vai para o navegador. Tire essa chave do código do site, guarde a chave nova numa variável de ambiente do servidor e faça as chamadas que usam essa chave pelo servidor, nunca pelo navegador.`,
      ),
      manualIntroduction: `Primeiro, troque a chave ${WHERE_TO_REPLACE[kind]}: a antiga já vazou e precisa parar de funcionar. Depois, guarde a nova numa variável de ambiente do servidor e use assim:`,
      manualCode:
        "// só no servidor, nunca no código do site\nconst chave = process.env.MINHA_CHAVE;",
      fixedConfirmation:
        "A chave antiga foi cancelada e nenhuma chave secreta aparece mais no código do site.",
    };
  };
}

const GUIDES: GuideBook = Object.fromEntries(
  Object.entries(PROBLEMS).map(([kind, problem]) => [problem.id, guideFor(kind as SecretKind)]),
);

export function describeClientSecretsFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
