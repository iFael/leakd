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
- `readTarball`: abre na memória o pacote de código (.tar.gz) que uma plataforma entrega, com limite de tamanho total, de quantidade de arquivos e de tamanho por arquivo. Arquivo grande demais ou que não é texto entra só com o caminho.

## Conectores

- **GitHub** (`createGitHubConnector`): a pessoa instala o app do Leakd no GitHub e escolhe os repositórios. Na volta, o Leakd confere com o acesso dela (de uso único, devolvido na hora) que a instalação é mesmo dela e que está na conta pessoal dela. Instalação de organização ou de outra pessoa é recusada (`account-not-owned`): quem só colabora num repositório de outra conta também vê a instalação, e o Leakd leria todos os repositórios dela. Para cada análise, pede um acesso de 1 hora só de leitura (`contents` e `metadata`), nunca guardado. Lê o código atual (até 50 MB compactado) e as últimas 10 mudanças do histórico. Desligar remove o app da conta da pessoa.
- **Vercel** (`createVercelConnector`): a pessoa instala a integração do Leakd e escolhe os projetos. Na volta, o código de uso único só vale para a instalação que ela acabou de fazer; número trocado é recusado. Para cada uso, pede um acesso de 1 hora da instalação, nunca guardado. Lê os domínios do projeto, se o código e os registros de montagem estão públicos e se as prévias abrem para qualquer pessoa. Nunca lê as variáveis de ambiente: a Vercel só as libera junto com permissão de escrita. O domínio do app num projeto da conta ligada também prova que o app é da pessoa. Desligar remove a integração.
- **Supabase** (`createSupabaseConnector`): a pessoa autoriza o Leakd na organização, só com permissões de leitura (OAuth com PKCE). O Supabase dá um acesso de renovação, guardado no cofre; cada uso troca por um acesso curto. Lê as regras do banco (tabelas, regras de acesso, funções e pastas de arquivos) pela consulta só de leitura do Supabase, com o usuário só de leitura dele. Nunca lê o conteúdo das tabelas. Desligar devolve o acesso ao Supabase.

## Regras

- **Só leitura.** Conectores nunca pedem nem usam permissão de escrita na conta da pessoa. O único pedido que não é leitura é o que tira o acesso do próprio Leakd.
- **Falha com motivo conhecido** (`CONNECTOR_FAILURES`), nunca com texto vindo da plataforma.
- O acesso guardado nunca passa por aqui embaralhado: o servidor abre o cofre antes e guarda de novo depois.
- Usa só os **tipos** do `motor`. Nunca usa a `interface` nem os `apps` (o lint confere).
- Testado com respostas simuladas, nunca contra contas reais.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta).
