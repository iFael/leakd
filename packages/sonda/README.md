# @leakd/sonda

O cliente de internet do Leakd: a única porta por onde o motor conversa com o app analisado. Segue os contratos `WebClient` e `DnsClient` do `@leakd/motor` e foi feito para nunca virar uma arma contra o próprio Leakd ou contra terceiros.

## O que ele garante

- **Só leitura.** Aceita apenas `GET`, `HEAD` e `OPTIONS`.
- **Nunca entra em rede interna.** Recusa a própria máquina, redes privadas, metadados da nuvem e as demais faixas reservadas (IPv4 e IPv6, inclusive IPv4 embrulhado em IPv6). Nomes internos (`localhost`, `.local`, `.internal` e parecidos) são recusados antes de qualquer consulta.
- **Sem truque de DNS.** O endereço é conferido na resolução do nome e a conexão usa exatamente o endereço conferido. Cada pedido abre uma conexão nova.
- **Redirecionamentos conferidos um a um**, com limite de saltos. Ao ir para outro site, os cabeçalhos extras são descartados.
- **Só as portas da web** (80 e 443), só `http` e `https`, sem usuário e senha no endereço.
- **Limites** de tempo por pedido, de tamanho da resposta (contado depois de descompactar, contra bomba de compressão) e de pedidos por análise.
- **Se apresenta** como `LeakdBot` em todo pedido.

## Consultas de DNS

`createDnsClient` lê registros A, AAAA, CNAME, NS, MX e TXT, usados para conferir domínio, e-mail e subdomínios.

- **Só consulta**, e nunca conecta nos endereços que encontra.
- **Recusa nomes internos** e nomes mal formados antes de perguntar ao DNS.
- **Limites** de tempo por consulta e de consultas por análise. Se o tempo acabar, a consulta é cancelada.
- Um nome sem registro do tipo pedido volta como lista vazia; um nome que não existe volta como `name-not-found`.

## Como usar

```ts
import {
  createDnsClient,
  createWebClient,
  DEFAULT_DNS_LIMITS,
  DEFAULT_WEB_LIMITS,
} from "@leakd/sonda";

const web = createWebClient(DEFAULT_WEB_LIMITS);
const result = await web.fetch({ url: "https://exemplo.com.br/" }, signal);

const dns = createDnsClient(DEFAULT_DNS_LIMITS);
const aliases = await dns.resolve("exemplo.com.br", "CNAME", signal);
```

Cada análise cria os seus clientes, para que os limites valham por análise.

## Laboratório

`@leakd/sonda/testing` traz `createLabWebClient`, que só fala com a própria máquina (`127.0.0.1` e `::1`), em qualquer porta. Serve para os testes subirem sites de exemplo. O lint proíbe usá-lo fora dos testes.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta). Cobertura mínima: 90%.
