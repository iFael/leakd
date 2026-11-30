# @leakd/config

Configurações compartilhadas por todas as partes do Leakd, para que todas sigam as mesmas regras.

## O que tem aqui

- `typescript/base.json`: TypeScript em modo estrito, com as regras extras dos [padrões de código](../../docs/padroes-de-codigo.md).
- `eslint/base.js`: regras de lint de todo o repositório (tamanho de funções e arquivos, nomes, proibição de `any`, `eval` e `console`).
- `vitest/base.js`: configuração dos testes, com cobertura medida e mínimo por parte (o motor exige 90%).
- `eslint/boundaries.js`: as fronteiras entre as partes ("quem pode usar quem").

## Como usar

No `tsconfig.json` de cada parte:

```json
{
  "extends": "@leakd/config/typescript/base.json",
  "include": ["src"]
}
```

E no `package.json` da parte, o script `"typecheck": "tsc --noEmit"`.

## Como testar

Na raiz do repositório: `pnpm typecheck`, `pnpm test`, `pnpm lint` e `pnpm format:check`.
