# Arquitetura

Documento vivo. Descreve como o sistema está e como será organizado. Muda por Pull Request, como o código.

## Como está no código hoje

O repositório é um monorepo (pnpm + Turborepo): várias partes independentes no mesmo lugar, cada uma com seu `package.json`, seus testes e seu README.

| Pasta                  | Parte                                                 | Pode usar                                                        |
| ---------------------- | ----------------------------------------------------- | ---------------------------------------------------------------- |
| `packages/motor`       | Verificações e nota de 0 a 100                        | Nada                                                             |
| `packages/sonda`       | Cliente de internet seguro, só leitura                | Só os **tipos** do `motor`                                       |
| `packages/navegador`   | Navegador de verdade, preso à sonda, só leitura       | Só os **tipos** do `motor`                                       |
| `packages/laboratorio` | Sites de exemplo para testar o motor de ponta a ponta | `motor` e `sonda`, só nos testes                                 |
| `packages/conectores`  | Contrato que toda plataforma segue                    | Só os **tipos** do `motor`                                       |
| `packages/dados`       | Contrato de acesso a contas, apps e análises          | Só os **tipos** do `motor`                                       |
| `packages/execucao`    | Roda a análise e grava o resultado (site e vigia)     | `motor`, `sonda`, `navegador`, `conectores` e `dados`            |
| `packages/interface`   | Cores, fontes e componentes do guia de identidade     | Nada                                                             |
| `packages/config`      | Regras compartilhadas de TypeScript, lint e testes    | Nada                                                             |
| `apps/web`             | O site, em Next.js                                    | `interface`, `motor`, `conectores`, `dados`, `sonda`, `execucao` |
| `apps/vigia`           | Vigia semanal: analisa os apps vigiados e avisa       | `motor`, `dados` e `execucao`                                    |
| `supabase`             | Tabelas do banco, trava de acesso e seus testes       | Nada                                                             |

A coluna "Pode usar" é conferida pelo lint: se uma parte usar outra que não pode, o Pull Request não passa.

### Telas

As telas e seus endereços estão no [README do app web](../apps/web/README.md#telas). Cada tela é uma pasta em `apps/web/src/features/`; as rotas em `apps/web/src/app/` só montam a tela. O visual vem só do pacote `interface` (Tailwind com os tokens do guia), então dá para trocar o visual sem mexer nas telas.

### Segurança do site

- **Cabeçalhos de segurança** em todas as páginas (`apps/web/src/shared/security`): HSTS, proteção contra o site ser aberto dentro de outro e uma política de conteúdo (CSP) que só deixa rodar os scripts do próprio Leakd. Cada resposta ganha uma chave nova (`nonce`), criada em `apps/web/src/proxy.ts`.
- **Configuração conferida ao subir** (`apps/web/src/shared/environment`): se faltar alguma variável ou ela estiver errada, o site nem sobe e diz qual é. A lista de variáveis fica em `apps/web/.env.example`.

### Onde roda

- **Vercel**, a partir da pasta `apps/web`, com Node 26.
- Todo Pull Request gera uma prévia privada, que só abre com login.
- A `main` é a produção.

## Partes do sistema

| Parte                            | O que faz                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **App web**                      | As telas: entrar, verificar, resultado, resolver, Meus apps, acesso gratuito e configurações                    |
| **Motor de análise**             | Roda as verificações e calcula a nota. Não sabe nada de telas nem de plataformas específicas                    |
| **Sonda**                        | A única porta do motor para a internet: só leitura, nunca entra em rede interna, com limites de tempo e tamanho |
| **Conectores**                   | Um por plataforma (repositórios, bancos de dados, hospedagens). Plataforma nova = conector novo                 |
| **Executores isolados**          | Rodam as análises fora do app, em ambiente separado e descartável                                               |
| **Servidor MCP (planejado)**     | Leva o Leakd para dentro do Claude Code, Cursor, ChatGPT e GitHub Copilot                                       |
| **CLI (`npx leakd`, planejado)** | Roda a análise no computador da pessoa e envia só o resultado                                                   |

## Formas de verificar

1. Colar o link do app, com prova de que o app é da pessoa.
2. Conectar uma plataforma configurada (GitHub, Vercel ou Supabase), só com permissão de leitura.

O assistente de IA (MCP) e o terminal (CLI) são planejados e ainda não executam análises.

## Princípios

- Só analisar o que a pessoa provou que é dela.
- Só permissão de leitura. Testes que não alteram nem derrubam o app.
- Código analisado é apagado depois da análise.
- Visual separado da lógica: dá para trocar a interface inteira sem mexer no motor.
