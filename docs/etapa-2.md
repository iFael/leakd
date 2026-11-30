# Etapa 2. Telas no código

**Objetivo:** todas as telas do protótipo funcionando no site, com dados de exemplo. Ainda não existe login, banco de dados nem verificação de verdade: as telas mostram como o Leakd vai funcionar.

O visual segue o protótipo atual, sem redesenho. Ele vai evoluir depois, direto no código. Como cores e componentes ficam todos no pacote `interface`, trocar o visual mais tarde não exige refazer as telas.

## Fases

A etapa é dividida em fases. Antes de cada fase, o que vai ser feito é explicado ao dono do projeto. Uma fase só começa quando a anterior está pronta.

### Fase 1. Esqueleto do site

| #   | Entrega                | Pronto quando                                                        |
| --- | ---------------------- | -------------------------------------------------------------------- |
| 1   | Moldura das telas      | Topo, menu e rodapé iguais em todas as telas                         |
| 2   | Endereço de cada tela  | Todas as telas abaixo existem e dá para navegar entre elas pelo menu |
| 3   | Componentes que faltam | Nota de 0 a 100 e selos de status no pacote `interface`, com testes  |

### Fase 2. Fluxo principal

| #   | Entrega                 | Pronto quando                                                                 |
| --- | ----------------------- | ----------------------------------------------------------------------------- |
| 4   | Início                  | Escolher como verificar e colar o link do app                                 |
| 5   | Verificando e Resultado | Análise em andamento, depois a nota e os problemas do mais grave ao mais leve |
| 6   | Resolver o problema     | O que é, por que importa, texto pronto para a IA e passo a passo              |

### Fase 3. Demais telas

| #   | Entrega                           | Pronto quando                                              |
| --- | --------------------------------- | ---------------------------------------------------------- |
| 7   | Entrar e Boas-vindas              | Telas prontas, sem login de verdade (entra na Etapa 3)     |
| 8   | Provar, Conectar e Assistente     | Os três jeitos de verificar, com dados de exemplo          |
| 9   | Meus apps, Planos e Configurações | Telas prontas, sem pagamento de verdade (Etapa 6)          |
| 10  | Tudo certo, erro e vazio          | Os estados especiais aparecem nas telas onde fazem sentido |

### Fase 4. Fechamento

| #   | Entrega                   | Pronto quando                                            |
| --- | ------------------------- | -------------------------------------------------------- |
| 11  | Acessibilidade            | Navegação por teclado, rótulos e contraste conferidos    |
| 12  | Documentação atualizada   | README do app web e arquitetura com as telas             |
| 13  | Revisão completa da etapa | Falhas, vulnerabilidades e erros procurados e corrigidos |

## As telas e seus endereços

| Tela do protótipo               | Endereço                    |
| ------------------------------- | --------------------------- |
| 1. Entrar ou criar conta        | `/entrar`                   |
| 2. Boas-vindas                  | `/boas-vindas`              |
| 3. Como você quer verificar     | `/` (Início)                |
| 4a. Provar que o app é seu      | `/provar`                   |
| 4b. Conectar plataforma         | `/conectar`                 |
| 4c. No assistente e no terminal | `/assistente`               |
| 5 e 6. Verificando e Resultado  | `/analises/[id]`            |
| 7. Resolver o problema          | `/analises/[id]/[problema]` |
| 8. Meus apps                    | `/meus-apps`                |
| 9. Planos e pagamento           | `/planos`                   |
| 10. Configurações               | `/configuracoes`            |
| 11. Tudo certo, erro e vazio    | Estados dentro das telas    |

Os endereços ficam em português porque aparecem para quem usa. As pastas de código seguem em inglês.

## O que não entra

- Redesenho do visual (fica para depois, direto no código).
- Versão para celular (tela 12 do protótipo).
- Login e banco de dados (Etapa 3).
- Verificações reais de segurança (Etapa 4).
- Conectores reais (Etapa 5).
- Pagamento de verdade (Etapa 6).
- A página de apresentação do Leakd para o público (site de divulgação, à parte).

## Como vai ser entregue

Fase por fase, em PRs pequenos para a `dev`, um assunto por PR. Cada PR só entra com todas as verificações automáticas aprovadas.

## Decisões tomadas

| Decisão         | Escolha                                                 |
| --------------- | ------------------------------------------------------- |
| Visual          | Protótipo atual, sem redesenho; evolui depois no código |
| Dados nas telas | Dados de exemplo fixos, guardados junto de cada tela    |
| Idioma          | Endereços em português; código e pastas em inglês       |

## Como saber que a etapa terminou

- Todas as fases prontas.
- Verificação `qualidade` verde na `dev`.
- Revisão completa feita e corrigida.
- Confirmação do dono do projeto.
