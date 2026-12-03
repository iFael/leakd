# @leakd/conectores

A ligação do Leakd com as plataformas onde os apps moram (repositório, hospedagem, banco de dados). Cada plataforma é um conector independente, e todos seguem o mesmo contrato. Assim, o Leakd não depende de nenhuma plataforma específica.

## O que tem aqui

- `Connector`: o contrato que todo conector segue.
  - `authorizationUrl`: o endereço da plataforma onde a pessoa autoriza o Leakd. O `state` amarra a volta à pessoa que começou.
  - `completeAuthorization`: confere com a própria plataforma que a conta é da pessoa e devolve o que guardar (`ConnectionGrant`).
  - `openSession`: abre uma conversa com a plataforma para listar os projetos e ler um deles. Quando a plataforma troca o acesso a cada uso, a sessão traz o novo (`renewedAccess`), e o servidor guarda esse no lugar do antigo.
  - `disconnect`: tira o acesso do Leakd na plataforma.
- `PLATFORM_IDS` e `PLATFORM_READS`: as plataformas e o que cada uma lê do app (o GitHub, o código; a Vercel, a hospedagem; o Supabase, o banco). A leitura sai já no formato do motor (`InsideSources`).
- `createPlatformHttp`: o cliente das APIs das plataformas. Só fala com os endereços da própria plataforma, inclusive nos redirecionamentos (e sem as credenciais depois de redirecionar), e corta respostas grandes demais ou demoradas.
- `findConnector`: o conector de uma plataforma, entre os que o servidor montou.

## Regras

- **Só leitura.** Conectores nunca pedem nem usam permissão de escrita na conta da pessoa. O único pedido que não é leitura é o que tira o acesso do próprio Leakd.
- **Falha com motivo conhecido** (`CONNECTOR_FAILURES`), nunca com texto vindo da plataforma.
- O acesso guardado nunca passa por aqui embaralhado: o servidor abre o cofre antes e guarda de novo depois.
- Usa só os **tipos** do `motor`. Nunca usa a `interface` nem os `apps` (o lint confere).
- Testado com respostas simuladas, nunca contra contas reais.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta).
