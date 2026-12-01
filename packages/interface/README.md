# @leakd/interface

As cores, fontes, espaçamentos e componentes do guia de identidade do Leakd (Cadeado Cristal). Toda tela usa só o que está aqui: nada de cor ou tamanho escrito direto na tela.

## O que tem aqui

- `tokens.css`: o tema do Tailwind com as variáveis do guia (cores dos temas escuro e claro, status, severidade, tipografia, espaçamentos, raios e sombras). Cada token vira classe: `bg-surface`, `text-h1`, `rounded-md`. O tema escuro é o padrão; `data-theme="light"` liga o claro.
- `cn`: junta classes do Tailwind e resolve conflitos (a última ganha).
- `FOCUS_RING`: as classes do anel de foco do guia.
- `Button`: botão. `variant="primary"` para a ação principal (uma por tela), `"secondary"` para o resto e `"link"` para uma ação no meio do texto. Com `asChild`, aplica o visual no filho (por exemplo um `Link`).
- `Input` e `Label`: campo e rótulo soltos, no padrão do shadcn/ui.
- `TextField`: campo de texto completo, com rótulo obrigatório e mensagem de erro acessível.
- `Progress`: barra de andamento acessível (Radix), com nome e texto lido em voz alta.
- `Card`: cartão, com título opcional.
- `Score`: a nota de 0 a 100 em destaque (`size="large"` no resultado, `"medium"` nas listas). Sem nota, mostra "—".
- `SeverityIndicator`: a gravidade de um problema (Crítico, Grave, Médio, Baixo), com bolinha e texto.
- `StatusIndicator`: bolinha com o nome do status (Protegido, Atenção, Vazando, Em análise, Não monitorado). A cor nunca aparece sem o texto.

## Como usar

O app importa os tokens no CSS de entrada, junto do Tailwind, e avisa o Tailwind para ler as classes deste pacote:

```css
@import "@leakd/interface/tokens.css";
@source "../../../../packages/interface/src";
```

```tsx
import { Button, Card, TextField } from "@leakd/interface";
```

As fontes (Inter e JetBrains Mono) são carregadas pelo app e entram pelas variáveis `--font-inter` e `--font-jetbrains-mono`.

## Regras

- Não tem regra de negócio nem acesso a dados: os componentes recebem tudo pronto.
- Estilo só com classes do Tailwind e os tokens do guia. Componente novo segue o padrão do shadcn/ui, com o Radix para a acessibilidade (veja os [padrões de código](../../docs/padroes-de-codigo.md#8-interface)).
- Nunca usa o `motor` nem os `conectores` (o lint confere).
- Acessibilidade nível WCAG AA: rótulos, foco visível e contraste do guia.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta).
