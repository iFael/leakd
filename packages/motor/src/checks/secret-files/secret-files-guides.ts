import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { SECRET_FILES_PROBLEMS as PROBLEMS } from "./secret-files-problems";
import type { SecretFileKind } from "./secret-file-catalog";

/** O que fazer com o que vazou, em palavras simples, antes de tirar o arquivo. */
const WHAT_TO_REPLACE: Readonly<Record<SecretFileKind, string>> = {
  "env-file":
    "troque todas as chaves e senhas que estão no arquivo, cada uma no painel do serviço dela",
  "database-dump":
    "confira quais dados de clientes estavam na cópia e, se havia senhas, peça para as pessoas trocarem",
  "private-key-file": "gere um novo par de chaves e cancele o antigo onde ele é aceito",
  "service-account": "apague essa credencial no painel da nuvem e crie outra",
};

function guideFor(kind: SecretFileKind): (finding: Finding) => FixGuide {
  return (finding) => {
    const file = finding.location ?? "esse arquivo";
    const quoted = shellQuote(finding.location ?? "caminho/do/arquivo");
    return {
      explanation: `O arquivo ${file} está guardado no repositório. Quem tem acesso ao código (e qualquer pessoa, se o repositório for público) consegue baixar o arquivo. Apagar agora não basta: ele continua no histórico das mudanças.`,
      aiInstruction: askAssistant(
        `O arquivo ${file} está guardado no repositório e não devia. Tire esse arquivo do repositório, coloque o nome dele no .gitignore e, se o app precisa dele, leia os valores de variáveis de ambiente do servidor.`,
      ),
      manualIntroduction: `Primeiro, ${WHAT_TO_REPLACE[kind]}: o que estava no arquivo já pode ter sido copiado. Depois, tire o arquivo do repositório e impeça que ele volte:`,
      manualCode: `git rm --cached ${quoted}\necho ${quoted} >> .gitignore\ngit commit -m "tira arquivo secreto"`,
      fixedConfirmation: "O arquivo saiu do repositório e o que estava nele foi trocado.",
    };
  };
}

/** Aspas simples: o nome do arquivo vai para o terminal sem virar comando. */
function shellQuote(text: string): string {
  return `'${text.replaceAll("'", "'\\''")}'`;
}

const GUIDES: GuideBook = Object.fromEntries(
  Object.entries(PROBLEMS).map(([kind, problem]) => [problem.id, guideFor(kind as SecretFileKind)]),
);

export function describeSecretFilesFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
