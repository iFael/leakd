import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { OPEN_DATABASE_PROBLEMS as PROBLEMS } from "./open-database-problems";

const RLS_CODE = (table: string): string =>
  `alter table public.${table} enable row level security;\n\ncreate policy "cada pessoa le os proprios dados"\n  on public.${table} for select\n  using ( auth.uid() = user_id );`;

function tableGuide(isPersonal: boolean): (finding: Finding) => FixGuide {
  return (finding) => {
    const table = finding.location ?? "tabela";
    const purpose = isPersonal
      ? `Testamos sem fazer login e conseguimos ler a tabela "${table}", que tem dados pessoais. Isso é um vazamento de dados e pode exigir aviso à ANPD pela LGPD.`
      : `Testamos sem fazer login e conseguimos ler a tabela "${table}". Se ela não for de propósito pública (como um catálogo de produtos), qualquer pessoa está vendo o que não devia.`;
    return {
      explanation: `O banco de dados do seu app não confere quem está pedindo as informações. ${purpose}`,
      aiInstruction: askAssistant(
        `No banco de dados do meu app (Supabase), a tabela "${table}" pode ser lida por qualquer pessoa sem login. Ligue a proteção por linha (RLS) nessa tabela e crie regras para que cada usuário leia só os próprios dados. Confira as outras tabelas do banco do mesmo jeito.`,
      ),
      manualIntroduction:
        "No editor de SQL do Supabase, ligue a proteção por linha (RLS) e crie a regra de acesso. Troque user_id pela coluna que guarda o dono da linha:",
      manualCode: RLS_CODE(table),
      fixedConfirmation: `A tabela "${table}" volta vazia para quem não fez login.`,
    };
  };
}

const GUIDES: GuideBook = {
  [PROBLEMS.personalTable.id]: tableGuide(true),
  [PROBLEMS.openTable.id]: tableGuide(false),
  [PROBLEMS.openRealtimeDatabase.id]: (finding): FixGuide => ({
    explanation: `O banco do Firebase em ${finding.location ?? "seu app"} entrega os dados para qualquer pessoa, sem login. As regras de segurança estão liberadas para leitura.`,
    aiInstruction: askAssistant(
      "As regras do meu Firebase Realtime Database permitem leitura sem login. Reescreva as regras para que só usuários logados leiam, e cada um só os próprios dados.",
    ),
    manualIntroduction:
      "No console do Firebase, em Realtime Database > Regras, troque as regras por algo assim (ajuste ao seu app):",
    manualCode:
      '{\n  "rules": {\n    "usuarios": {\n      "$uid": {\n        ".read": "auth != null && auth.uid === $uid",\n        ".write": "auth != null && auth.uid === $uid"\n      }\n    }\n  }\n}',
    fixedConfirmation: 'Abrir o endereço do banco com /.json no fim responde "Permission denied".',
  }),
};

export function describeOpenDatabaseFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
