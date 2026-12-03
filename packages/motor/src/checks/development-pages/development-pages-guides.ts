import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { DEVELOPMENT_PAGES_PROBLEMS as PROBLEMS } from "./development-pages-problems";

function where(finding: Finding): string {
  return finding.location ?? "o seu app";
}

const GUIDES: GuideBook = {
  [PROBLEMS["development-mode"].id]: (finding): FixGuide => ({
    explanation: `O endereço ${where(finding)} roda em modo de desenvolvimento, que é feito só para o computador de quem programa. Nesse modo o app mostra erros com detalhes internos e caminhos de arquivos, fica mais lento e pode trazer ferramentas que ajudam um invasor.`,
    aiInstruction: askAssistant(
      "Meu app foi publicado em modo de desenvolvimento (servidor de desenvolvimento ou depuração ligada). Configure a publicação para gerar e rodar a versão de produção do app e desligue o modo de depuração do framework em produção.",
    ),
    manualIntroduction:
      "Publique a versão de produção, nunca o servidor de desenvolvimento. Exemplos para Node.js (Vite, Next.js) e para Django:",
    manualCode:
      "# Node.js: gerar e rodar a versão de produção\nnpm run build\nnpm start\n\n# Django (settings.py)\nDEBUG = False",
    fixedConfirmation:
      "O site abre pela versão de produção, e uma página que não existe mostra só um aviso simples.",
  }),
  [PROBLEMS["api-docs"].id]: (finding): FixGuide => ({
    explanation: `A documentação da sua API abre em ${where(finding)} para qualquer pessoa. Ela lista todos os endereços da API e o que cada um aceita: é o mapa que um invasor procuraria para testar o seu app.`,
    aiInstruction: askAssistant(
      `A documentação da API do meu app (Swagger/OpenAPI) abre sem login em ${where(finding)}. Desligue essa documentação em produção ou deixe-a acessível só para pessoas logadas da equipe.`,
    ),
    manualIntroduction:
      "Desligue a documentação em produção. Exemplo para FastAPI (no Spring, use springdoc.api-docs.enabled=false):",
    manualCode:
      'app = FastAPI(\n    docs_url=None if producao else "/docs",\n    redoc_url=None,\n    openapi_url=None if producao else "/openapi.json",\n)',
    fixedConfirmation: 'O endereço da documentação responde "não encontrado" ou pede login.',
  }),
  [PROBLEMS["graphql-schema"].id]: (finding): FixGuide => ({
    explanation: `A sua API GraphQL em ${where(finding)} responde a quem pergunta pela estrutura completa: todas as consultas, campos e ações que ela aceita. Isso entrega o mapa da API para quem quer atacar.`,
    aiInstruction: askAssistant(
      "A API GraphQL do meu app responde a consultas de introspecção (__schema) em produção. Desligue a introspecção em produção, mantendo só no ambiente de desenvolvimento.",
    ),
    manualIntroduction: "Desligue a introspecção em produção. Exemplo para Apollo Server:",
    manualCode:
      'const server = new ApolloServer({\n  schema,\n  introspection: process.env.NODE_ENV !== "production",\n});',
    fixedConfirmation: "Uma consulta por __schema em produção responde com erro.",
  }),
  [PROBLEMS["test-page"].id]: (finding): FixGuide => ({
    explanation: `A página ${where(finding)} mostra toda a configuração do servidor: versões, pastas, módulos instalados e, às vezes, senhas em variáveis de ambiente. Ela serve só para testes e não pode ficar no ar.`,
    aiInstruction: askAssistant(
      `Existe uma página de teste do PHP (phpinfo) publicada em ${where(finding)}. Apague esse arquivo do servidor e confira se há outros arquivos de teste parecidos na pasta publicada.`,
    ),
    manualIntroduction: "Apague o arquivo da pasta publicada do servidor:",
    manualCode: "rm phpinfo.php info.php",
    fixedConfirmation: 'O endereço da página de teste responde "não encontrado".',
  }),
};

export function describeDevelopmentPagesFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
