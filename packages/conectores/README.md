# @leakd/conectores

A ligação do Leakd com as plataformas onde os apps moram (repositório, hospedagem, banco de dados). Cada plataforma é um conector independente, e todos seguem o mesmo contrato. Assim, o Leakd não depende de nenhuma plataforma específica.

## O que tem aqui

- `Connector`: o contrato que todo conector segue. Conectores só leem, nunca alteram nada.
- `findConnector`: encontra um conector pelo nome.

Os conectores reais (GitHub, Vercel, Supabase e outros) entram na Etapa 5.

## Regras

- Usa só os **tipos** do `motor`. Nunca usa a `interface` nem os `apps` (o lint confere).
- Testado com respostas simuladas, nunca contra contas reais.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta).
