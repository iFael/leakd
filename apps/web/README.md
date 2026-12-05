# @leakd/web

O site e o painel do Leakd, em Next.js.

## Pastas

- `src/app/`: as rotas. Só montam a tela, sem regra de negócio.
- `src/features/`: uma pasta por funcionalidade, com componentes e testes juntos.
- `src/shared/`: só o que é usado por 2 ou mais funcionalidades.

## Telas

Login, banco e análises reais estão disponíveis. As rotas de exemplo usam dados fictícios identificados na tela. Em uma análise real, o reteste de um problema inicia uma nova análise completa, com as mesmas verificações de propriedade e limites. O resultado do servidor, e não um temporizador, indica a conclusão. Enquanto a análise roda, não há estimativa de progresso por etapa. A nota armazenada pelo motor é a mesma na lista e no resultado. Achados graves têm prioridade na classificação; verificações inconclusivas ou sem relatório não recebem aprovação. O resumo de apps considera também avisos, verificações interrompidas e apps ainda não verificados.

Nesta fase o Leakd é gratuito. A rota antiga de planos informa isso e não oferece pagamento. Assistentes de IA e terminal são recursos planejados, com demonstrações fictícias sem instalação. A seleção de plataformas usa os conectores configurados; Meus apps mostra as fontes vinculadas com metadados protegidos pela RLS.

| Endereço                    | Tela                              | Pasta em `src/features/` |
| --------------------------- | --------------------------------- | ------------------------ |
| `/entrar`                   | Entrar ou criar conta             | `sign-in`                |
| `/boas-vindas`              | Boas-vindas                       | `welcome`                |
| `/`                         | Início: como você quer verificar  | `home`                   |
| `/provar`                   | Provar que o app é seu            | `prove-ownership`        |
| `/conectar`                 | Conectar uma plataforma           | `connect-platform`       |
| `/assistente`               | Demonstração de assistentes e CLI | `assistant-demo`         |
| `/analises/[id]`            | Verificando e resultado           | `analysis`               |
| `/analises/[id]/[problema]` | Resolver um problema              | `finding`                |
| `/meus-apps`                | Meus apps                         | `my-apps`                |
| `/planos`                   | Informação de acesso gratuito     | `plans`                  |
| `/configuracoes`            | Configurações                     | `settings`               |

As molduras ficam em `account-shell` (telas antes de entrar, só com a logo) e `app-shell` (logo, menu e o link "Pular para o conteúdo").

### Exemplos para ver cada estado

| Endereço                   | O que mostra                      |
| -------------------------- | --------------------------------- |
| `/analises/exemplo`        | Análise com problemas graves      |
| `/analises/loja-da-ana`    | Tudo certo: só avisos leves       |
| `/analises/fora-do-ar`     | Erro: não conseguimos abrir o app |
| `/meus-apps?exemplo=vazio` | Nenhum app cadastrado ainda       |

## Acessibilidade

Toda tela precisa funcionar só com o teclado, com o anel de foco visível, e ter nomes que façam sentido para leitor de tela. Na Etapa 2 todas as telas foram conferidas com o axe (regras WCAG 2.1 AA) e os pontos encontrados foram corrigidos.

## Configuração

Copie `.env.example` para `.env.local` (na pasta `apps/web`) e ajuste os valores. Se faltar alguma variável ou ela estiver errada, o site não sobe e mostra qual é.

## Como rodar

Na raiz do repositório:

```bash
pnpm install
pnpm --filter @leakd/web dev
```

E abra http://localhost:3000.

## Como testar

`pnpm lint`, `pnpm typecheck` e `pnpm build` na raiz.
