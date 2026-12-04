import type { Finding } from "../../finding/finding";
import type { FixGuide } from "../../guide/fix-guide";
import { askAssistant } from "../../guide/fix-guide";

/** O item do banco onde o problema apareceu, como "public.pedidos". */
function itemOf(finding: Finding): string {
  return finding.location ?? "o item do banco";
}

/** O nome do item com aspas, pronto para o SQL. */
function quotedName(finding: Finding): string {
  const item = itemOf(finding);
  const dot = item.indexOf(".");
  const parts = dot < 0 ? [item] : [item.slice(0, dot), item.slice(dot + 1)];
  return parts.map((part) => `"${part.replaceAll('"', '""')}"`).join(".");
}

export function describeRowSecurityFix(finding: Finding): FixGuide {
  const table = itemOf(finding);
  return {
    explanation: `A tabela ${table} pode ser pedida pela parte pública do banco e não tem regras de acesso ligadas. Assim, qualquer pessoa que abra o app consegue ler, mudar e apagar os dados dela, sem login.`,
    aiInstruction: askAssistant(
      `No Supabase, a tabela ${table} está sem RLS (Row Level Security) e pode ser acessada pelo papel anon. Ligue o RLS nessa tabela e crie regras de acesso que deixem cada pessoa ver e mudar só os próprios dados, de acordo com o uso da tabela no app.`,
    ),
    manualIntroduction: `No Supabase, abra o SQL Editor e rode o comando abaixo. Depois crie as regras de acesso que o app precisa (sem regra nenhuma, ninguém de fora acessa a tabela):`,
    manualCode: `alter table ${quotedName(finding)} enable row level security;`,
    fixedConfirmation: `A tabela ${table} aparece com RLS ligado e só responde ao que as regras de acesso permitem.`,
  };
}

export function describeOpenReadFix(finding: Finding): FixGuide {
  const table = itemOf(finding);
  return {
    explanation: `Uma regra de acesso da tabela ${table} vale para quem não fez login e não filtra nenhuma linha. Qualquer pessoa consegue ler a tabela inteira pela parte pública do banco.`,
    aiInstruction: askAssistant(
      `No Supabase, a tabela ${table} tem uma regra de SELECT para anon (ou public) com USING (true). Troque essa regra por uma que libere só as linhas que realmente podem ser públicas, ou só para quem fez login e é dono da linha.`,
    ),
    manualIntroduction: `No Supabase, abra Authentication, depois Policies, e procure a regra da tabela ${table} que vale para anon ou public. Troque a condição dela por uma que filtre as linhas, por exemplo:`,
    manualCode: "using (auth.uid() = user_id)",
    fixedConfirmation: `Sem login, a tabela ${table} só mostra o que pode mesmo ser público, ou nada.`,
  };
}

export function describeOpenWriteFix(finding: Finding): FixGuide {
  const table = itemOf(finding);
  return {
    explanation: `Uma regra de acesso da tabela ${table} deixa quem não fez login criar, mudar ou apagar linhas sem nenhum filtro. Qualquer pessoa pode estragar ou apagar os dados do app.`,
    aiInstruction: askAssistant(
      `No Supabase, a tabela ${table} tem uma regra de escrita (INSERT, UPDATE, DELETE ou ALL) para anon ou public com condição true. Restrinja essa regra a quem fez login e só às linhas dessa pessoa.`,
    ),
    manualIntroduction: `No Supabase, abra Authentication, depois Policies, e procure a regra de escrita da tabela ${table} que vale para anon ou public. Troque o papel para authenticated e a condição por uma que filtre o dono, por exemplo:`,
    manualCode: "to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)",
    fixedConfirmation: `Sem login, ninguém consegue criar, mudar nem apagar linhas da tabela ${table}.`,
  };
}

export function describeVisitorFunctionFix(finding: Finding): FixGuide {
  const fn = itemOf(finding);
  return {
    explanation: `A função ${fn} roda com o poder de quem a criou (security definer), passando por cima das regras de acesso, e qualquer pessoa sem login pode chamá-la pela parte pública do banco.`,
    aiInstruction: askAssistant(
      `No Supabase, a função ${fn} é SECURITY DEFINER e pode ser executada pelo papel anon. Se ela não precisa desse poder, troque para SECURITY INVOKER; se precisa, tire a permissão de execução de anon (e de public) e confira o que ela faz com os dados recebidos.`,
    ),
    manualIntroduction: `No Supabase, abra o SQL Editor e tire a permissão de quem não fez login. Se o app precisar da função antes do login, revise o que ela faz em vez disso:`,
    manualCode: `revoke execute on function ${quotedName(finding)} from anon, public;`,
    fixedConfirmation: `A função ${fn} só pode ser chamada por quem o app permite.`,
  };
}

export function describePublicBucketFix(finding: Finding): FixGuide {
  const bucket = itemOf(finding);
  return {
    explanation: `A pasta de arquivos ${bucket} está marcada como pública: quem tiver o link de um arquivo baixa sem login. Isso é normal para imagens do site, mas não para documentos, fotos de pessoas ou arquivos enviados pelos usuários.`,
    aiInstruction: askAssistant(
      `No Supabase Storage, a pasta (bucket) ${bucket} é pública. Se ela guarda arquivos de usuários ou documentos, deixe-a privada e passe a entregar os arquivos por links temporários (signed URLs) para quem tem permissão.`,
    ),
    manualIntroduction: `Se a pasta guarda arquivos que não podem ser de todos, no Supabase abra Storage, escolha a pasta ${bucket}, entre em Edit bucket e desligue a opção abaixo:`,
    manualCode: "Public bucket: desligado",
    fixedConfirmation: `Os arquivos da pasta ${bucket} só abrem para quem tem permissão, ou ela guarda só arquivos que podem mesmo ser públicos.`,
  };
}
