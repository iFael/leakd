# @leakd/config

Configurações compartilhadas por todas as partes do Leakd, para que todas sigam as mesmas regras.

## O que tem aqui

- `typescript/base.json`: TypeScript em modo estrito, com as regras extras dos [padrões de código](../../docs/padroes-de-codigo.md).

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

Na raiz do repositório: `pnpm typecheck`.
