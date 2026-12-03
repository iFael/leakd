import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import type { ExposedFileKind } from "./exposed-file-catalog";
import { EXPOSED_FILES_PROBLEMS as PROBLEMS } from "./exposed-files-problems";

/** O que fazer com o que vazou, além de tirar o arquivo do ar. */
const WHAT_LEAKED: Readonly<Record<ExposedFileKind, string>> = {
  environment:
    "Troque todas as senhas e chaves que estavam nesse arquivo: elas já podem ter sido copiadas.",
  git: "Confira se alguma senha ou chave já passou pelo histórico do código e troque as que encontrar.",
  "database-backup":
    "Avalie quais dados estavam na cópia: se houver dados de clientes, isso é um incidente de segurança, e a LGPD (art. 48) pede aviso à ANPD e às pessoas afetadas.",
  "configuration-backup": "Troque a senha do banco de dados e as chaves que estavam no arquivo.",
  "cloud-credentials": "Cancele essas chaves no painel da nuvem e crie outras.",
  "package-token": "Cancele essa chave no site do registro de pacotes (como o npm) e crie outra.",
};

const SERVER_RULE =
  "# nginx: bloquear arquivos escondidos e cópias de segurança\nlocation ~ /\\.(?!well-known) { deny all; }\nlocation ~ \\.(sql|bak|old)$|~$ { deny all; }";

function guideFor(kind: ExposedFileKind): (finding: Finding) => FixGuide {
  return (finding) => {
    const file = finding.location ?? "o arquivo";
    return {
      explanation: `O endereço ${file} abre para qualquer pessoa e entrega um arquivo que devia ficar só no servidor. ${WHAT_LEAKED[kind]}`,
      aiInstruction: askAssistant(
        `O arquivo ${file} está publicado no meu site e abre para qualquer pessoa. Tire esse arquivo da pasta publicada, faça o servidor bloquear arquivos escondidos (que começam com ponto) e cópias de segurança (.sql, .bak) e me diga o que preciso trocar por causa do que vazou.`,
      ),
      manualIntroduction: `Apague o arquivo da pasta publicada do site e bloqueie esse tipo de arquivo no servidor. ${WHAT_LEAKED[kind]} Exemplo de bloqueio:`,
      manualCode: SERVER_RULE,
      fixedConfirmation: `O endereço ${file} responde "não encontrado" ou "acesso negado".`,
    };
  };
}

const GUIDES: GuideBook = Object.fromEntries(
  Object.entries(PROBLEMS).map(([kind, problem]) => [
    problem.id,
    guideFor(kind as ExposedFileKind),
  ]),
);

export function describeExposedFilesFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
