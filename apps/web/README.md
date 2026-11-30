# @leakd/web

O site e o painel do Leakd, em Next.js.

## Pastas

- `src/app/`: as rotas. Só montam a tela, sem regra de negócio.
- `src/features/`: uma pasta por funcionalidade, com componentes e testes juntos.
- `src/shared/`: só o que é usado por 3 ou mais funcionalidades.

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
