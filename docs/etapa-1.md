# Etapa 1. Base técnica

**Objetivo:** montar o esqueleto do Leakd onde todo o resto vai morar, já seguindo os [padrões de código](padroes-de-codigo.md). Ao fim desta etapa ainda não existe tela de verdade nem verificação de verdade, mas existe uma base que impede código mal feito de entrar.

## Fases

A etapa é dividida em fases. Antes de cada fase, o que vai ser feito é explicado ao dono do projeto. Uma fase só começa quando a anterior está pronta.

### Fase 1. Estrutura do repositório ✅

| #   | Entrega                          | Pronto quando                                    |
| --- | -------------------------------- | ------------------------------------------------ |
| 1   | Monorepo com pnpm e Turborepo    | `pnpm install` e `pnpm build` funcionam do zero  |
| 2   | Versão do Node e do pnpm fixadas | `.nvmrc`, `engines` e `packageManager` definidos |

### Fase 2. Regras automáticas ✅

| #   | Entrega                                          | Pronto quando                                                        |
| --- | ------------------------------------------------ | -------------------------------------------------------------------- |
| 3   | Configuração compartilhada de TypeScript estrito | Todos os pacotes usam a mesma base, sem exceções                     |
| 4   | Lint e formatação compartilhados                 | ESLint e Prettier rodando, com a regra de fronteiras entre as partes |
| 5   | Testes com Vitest                                | Testes rodando, com cobertura medida                                 |
| 6   | Verificação automática `qualidade`               | Roda em todo PR e vira obrigatória na proteção da `dev`              |

### Fase 3. Pacotes ✅

| #   | Entrega               | Pronto quando                                                                                                 |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| 7   | `packages/motor`      | Esqueleto com os tipos principais (verificação, problema, nota) e um teste de exemplo, sem verificações reais |
| 8   | `packages/conectores` | Esqueleto com o contrato que todo conector segue, sem conectores reais                                        |
| 9   | `packages/interface`  | Cores, fontes e espaçamentos do guia de identidade, e os componentes básicos: botão, campo, cartão            |

### Fase 4. App web ✅

| #   | Entrega                         | Pronto quando                                                      |
| --- | ------------------------------- | ------------------------------------------------------------------ |
| 10  | `apps/web`                      | Next.js com uma página inicial simples usando o pacote `interface` |
| 11  | Cabeçalhos de segurança         | CSP, HSTS e os demais do padrão, conferidos por teste              |
| 12  | Variáveis de ambiente validadas | O app não sobe se faltar alguma                                    |
| 13  | Prévia de cada PR na Vercel     | Cada PR gera um link privado para testar                           |

### Fase 5. Fechamento ✅

| #   | Entrega                   | Pronto quando                                                     |
| --- | ------------------------- | ----------------------------------------------------------------- |
| 14  | Documentação atualizada   | README de cada pacote, arquitetura e CONTRIBUTING com os comandos |
| 15  | Revisão completa da etapa | Falhas, vulnerabilidades e erros procurados e corrigidos          |

## O que não entra

- Telas do protótipo (Etapa 2).
- Versão para celular (fica para depois; o foco é o app web no computador).
- Login e banco de dados (Etapa 3).
- Verificações reais de segurança (Etapa 4).
- Conectores reais (Etapa 5).

## Como vai ser entregue

Fase por fase, em PRs pequenos para a `dev`, um assunto por PR. Cada PR só entra com todas as verificações automáticas aprovadas.

## Decisões tomadas

| Decisão                     | Escolha                                               |
| --------------------------- | ----------------------------------------------------- |
| Idioma dos nomes no código  | Inglês no código, português nos textos para o usuário |
| Prévia de cada PR na Vercel | Ligada já nesta etapa, com acesso só por login        |
| Versão do Node na Vercel    | Node 26, marcado no `package.json` do app web         |
| Validação das variáveis     | Zod; o site não sobe se faltar alguma                 |

## Como saber que a etapa terminou

- Todas as fases prontas.
- Verificação `qualidade` obrigatória e verde na `dev`.
- Revisão completa feita e corrigida.
- Confirmação do dono do projeto.
