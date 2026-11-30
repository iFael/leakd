import type { Analysis } from "./analysis";

/**
 * Análise de exemplo para as telas da Etapa 2. Os textos de "como resolver"
 * vão morar junto de cada verificação do motor quando ele chegar (Etapa 4).
 */
export const EXAMPLE_ANALYSIS: Analysis = {
  id: "exemplo",
  appAddress: "meuapp.com.br",
  checkedAt: "há 2 minutos",
  findings: [
    {
      id: "banco-aberto",
      checkId: "database-public-read",
      severity: "high",
      title: "Qualquer pessoa consegue ver os pedidos guardados no seu banco",
      guide: {
        explanation:
          "O banco de dados do seu app não confere quem está pedindo as informações. Testamos sem fazer login e conseguimos ler nome, e-mail e endereço dos pedidos.",
        aiInstruction:
          'No banco de dados do meu app, a tabela "pedidos" pode ser lida por qualquer pessoa sem login. Crie uma regra de acesso para que cada usuário consiga ler apenas os próprios pedidos. Não altere nenhuma outra parte do app.',
        manualIntroduction:
          "Exemplo para banco Postgres (como Supabase ou Neon). Abra o editor de SQL do seu banco e rode:",
        manualCode:
          'alter table public.pedidos enable row level security;\n\ncreate policy "cada cliente le os seus pedidos"\n  on public.pedidos for select\n  using ( auth.uid() = cliente_id );',
        fixedConfirmation: "Os pedidos não aparecem mais para quem não fez login.",
      },
    },
    {
      id: "chave-exposta",
      checkId: "secret-in-client-code",
      severity: "high",
      title: "Uma chave secreta do seu sistema aparece no código do site",
      location: "src/lib/checkout.js",
      guide: {
        explanation:
          "A chave do seu meio de pagamento está escrita no código que vai para o navegador. Qualquer pessoa que abrir o site consegue copiar e usar essa chave.",
        aiInstruction:
          "No arquivo src/lib/checkout.js existe uma chave secreta escrita direto no código do site. Mova essa chave para uma variável de ambiente no servidor e faça a chamada ao pagamento pelo servidor, nunca pelo navegador. Não altere nenhuma outra parte do app.",
        manualIntroduction:
          "Troque a chave no painel do seu meio de pagamento (a antiga já vazou). Depois, guarde a nova numa variável de ambiente do servidor e use assim:",
        manualCode:
          "// no servidor, nunca no navegador\nconst chave = process.env.CHAVE_PAGAMENTO;",
        fixedConfirmation: "A chave não aparece mais no código do site.",
      },
    },
    {
      id: "admin-sem-login",
      checkId: "admin-without-auth",
      severity: "medium",
      title: "A área de administrador abre sem pedir login",
      location: "/admin",
      guide: {
        explanation:
          "O endereço /admin do seu app abre direto, sem pedir senha. Quem descobrir esse endereço consegue ver a lista de usuários.",
        aiInstruction:
          "A página /admin do meu app abre sem login. Proteja essa rota para que só usuários logados com perfil de administrador consigam acessar. Quem não tiver permissão deve ir para a tela de login. Não altere nenhuma outra parte do app.",
        manualIntroduction:
          "A ideia é conferir o login antes de mostrar a página. Exemplo em JavaScript:",
        manualCode:
          'if (!usuario || usuario.perfil !== "admin") {\n  return redirecionar("/login");\n}',
        fixedConfirmation: "A área de administrador agora pede login.",
      },
    },
  ],
  passedChecks: [
    "Conexão segura (HTTPS)",
    "Senhas guardadas com criptografia",
    "Login com limite de tentativas",
    "Nenhuma senha no código do GitHub",
    "Bibliotecas atualizadas",
  ],
};

/** Por enquanto só existe a análise de exemplo. O banco de dados chega na Etapa 3. */
export function findAnalysis(analysisId: string): Analysis | undefined {
  return analysisId === EXAMPLE_ANALYSIS.id ? EXAMPLE_ANALYSIS : undefined;
}
