# @leakd/interface

As cores, fontes, espaçamentos e componentes do guia de identidade do Leakd (Cadeado Cristal). Toda tela usa só o que está aqui: nada de cor ou tamanho escrito direto na tela.

## O que tem aqui

- `tokens.css`: as variáveis do guia (cores dos temas escuro e claro, status, severidade, tipografia, espaçamentos, raios e sombras). O tema escuro é o padrão; `data-theme="light"` liga o claro.
- `Button`: botão. `variant="primary"` para a ação principal (uma por tela) e `"secondary"` para o resto.
- `TextField`: campo de texto com rótulo obrigatório e mensagem de erro acessível.
- `Card`: cartão, com título opcional.
- `Score`: a nota de 0 a 100 em destaque (`size="large"` no resultado, `"medium"` nas listas). Sem nota, mostra "—".
- `SeverityIndicator`: a gravidade de um problema (Crítico, Grave, Médio, Baixo), com bolinha e texto.
- `StatusIndicator`: bolinha com o nome do status (Protegido, Atenção, Vazando, Em análise, Não monitorado). A cor nunca aparece sem o texto.

## Como usar

```tsx
import "@leakd/interface/tokens.css";
import { Button, Card, TextField } from "@leakd/interface";
```

As fontes (Inter e JetBrains Mono) são carregadas pelo app e entram pelas variáveis `--font-inter` e `--font-jetbrains-mono`.

## Regras

- Não tem regra de negócio nem acesso a dados: os componentes recebem tudo pronto.
- Nunca usa o `motor` nem os `conectores` (o lint confere).
- Acessibilidade nível WCAG AA: rótulos, foco visível e contraste do guia.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta).
