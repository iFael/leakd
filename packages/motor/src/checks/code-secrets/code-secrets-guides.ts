import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { WHERE_TO_REPLACE } from "../client-secrets/client-secrets-guides";
import type { SecretKind } from "../client-secrets/secret-catalog";
import { CODE_SECRETS_PROBLEMS as PROBLEMS } from "./code-secrets-problems";

function guideFor(kind: SecretKind): (finding: Finding) => FixGuide {
  return (finding) => {
    const place = finding.location ?? "um arquivo do repositório";
    return {
      explanation: `Uma chave secreta está escrita em ${place}. Quem tem acesso ao código (e qualquer pessoa, se o repositório for público) consegue copiar e usar essa chave em seu nome. Apagar do código não basta: ela continua no histórico das mudanças.`,
      aiInstruction: askAssistant(
        `Em ${place} existe uma chave secreta escrita direto no código. Tire essa chave do código, leia a chave nova de uma variável de ambiente do servidor e confira se nenhum outro arquivo do repositório tem a mesma chave escrita.`,
      ),
      manualIntroduction: `Primeiro, troque a chave ${WHERE_TO_REPLACE[kind]}: a antiga já está no histórico e precisa parar de funcionar. Depois, guarde a nova numa variável de ambiente do servidor e use assim:`,
      manualCode:
        "// a chave fica na variável de ambiente, nunca no código\nconst chave = process.env.MINHA_CHAVE;",
      fixedConfirmation:
        "A chave antiga foi cancelada e nenhuma chave secreta aparece mais no código.",
    };
  };
}

const GUIDES: GuideBook = Object.fromEntries(
  Object.entries(PROBLEMS).map(([kind, problem]) => [problem.id, guideFor(kind as SecretKind)]),
);

export function describeCodeSecretsFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
