# @leakd/motor

O coração do Leakd: as verificações de segurança e o cálculo da nota de 0 a 100. Não depende de nenhuma tela nem de nenhuma plataforma, para poder ser usado pelo site, pelo terminal (`npx leakd`) e pelos assistentes de IA.

## O que tem aqui

- `Check`: o formato de toda verificação. As verificações reais entram na Etapa 4.
- `Finding`: um problema encontrado, com a gravidade (`critical`, `high`, `medium` ou `low`).
- `calculateScore`: a nota. Começa em 100 e cada problema desconta conforme a gravidade.
- `Result`: sucesso ou falha com motivo, em vez de erros soltos.

## Como usar

```ts
import { calculateScore } from "@leakd/motor";

const score = calculateScore(findings);
```

## Como testar

`pnpm test` na raiz (ou dentro desta pasta). Cobertura mínima: 90%.
