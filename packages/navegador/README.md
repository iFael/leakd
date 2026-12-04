# @leakd/navegador

Um navegador de verdade (Chromium) para ver o app como um visitante vê: roda o JavaScript da página e lê o texto que aparece na tela. Segue o contrato `BrowserClient` do `@leakd/motor` e é usado pela verificação de área de administrador aberta.

## O que ele garante

- **Tudo passa pela sonda.** O navegador não sai para a internet sozinho: cada pedido da página é interceptado e feito pelo `WebClient` recebido (a sonda), com todas as travas dela (sem rede interna, só portas da web, limites de tempo e de tamanho).
- **Sem caminho por fora.** O Chromium abre sem conseguir resolver nomes nem conectar direto (regras de DNS e proxy apontando para lugar nenhum), sem WebRTC e sem tarefas de fundo. WebSocket e conexões diretas não chegam a lugar algum.
- **Só leitura.** Pedidos que mudam algo (`POST`, `PUT`, `DELETE`, `sendBeacon`) são barrados antes de sair. Imagens, vídeos e fontes nem são buscados.
- **Sem memória.** Cada página abre num navegador novo, sem login, sem cookies guardados e sem service worker. Caixas de mensagem (`alert`, `confirm`) são fechadas sozinhas.
- **Um navegador por vez.** O Chromium da Vercel não abre duas cópias ao mesmo tempo, então os pedidos de página fazem fila no mesmo processo. Quem esperou além do próprio tempo desiste sem abrir nada.
- **Limites** de tempo por página e de tamanho do texto lido. O tempo da página conta depois de o navegador abrir (abrir é custo do Leakd, não do app). Se o tempo acabar, o navegador é fechado.
- **Nunca aprova no escuro.** Página que não deu para ler sai como falha, nunca como página vazia. Quem monta o navegador (a `execucao`) passa a sonda por `refuseBotChallenges`: um desafio da proteção contra robôs do app (Cloudflare, Vercel) vira falha `blocked-by-app`, e a verificação sai "não deu para verificar".

## Como usar

```ts
import { createBrowserClient } from "@leakd/navegador";
import { createWebClient, DEFAULT_WEB_LIMITS } from "@leakd/sonda";

const browser = createBrowserClient({ web: createWebClient(DEFAULT_WEB_LIMITS) });
const page = await browser.open("https://exemplo.com.br/admin", signal);
// page.value: endereço final, status, texto visível e se pede senha
```

Na Vercel, o Chromium vem do `@sparticuz/chromium`. O app que usa este pacote precisa marcar `@sparticuz/chromium` e `puppeteer-core` como pacotes externos do servidor e incluir a pasta `bin` do Chromium nas rotas que analisam.
