# @leakd/dados

A camada de acesso aos dados do Leakd: contas, apps e análises.

- `src/contract/`: o contrato que as telas usam (`AccountStore`, `AppStore`, `AnalysisStore`). Não sabe nada de Supabase.
- `src/motor-access/`: o acesso próprio do motor ao banco, com o usuário `leakd_motor`. Ele só grava o que a pessoa não pode forjar, como a prova de que o app é dela (`OwnershipRegistry`). Fica numa entrada separada, `@leakd/dados/motor`, e roda só no servidor, com o endereço em `MOTOR_DATABASE_URL`; um endereço com outro usuário é recusado.
- `src/motor-access/connection-vault.ts`: o cofre dos acessos às plataformas. O acesso de uma conta ligada só entra no banco embaralhado (AES-256-GCM), com a chave `CONNECTOR_VAULT_KEY` do servidor, e amarrado à pessoa, à plataforma e à conta: copiado para outra linha, não abre.
- `src/motor-access/connection-desk.ts`: as contas ligadas e de onde cada app é lido por dentro (`ConnectionDesk`). Só o servidor grava; o acesso passa sempre pelo cofre.
- `src/supabase/`: a tradução entre o banco do Supabase e o contrato. Trocar de fornecedor é escrever outra pasta como esta, sem mexer nas telas.

O arquivo `database.generated.ts` é gerado a partir do banco. Depois de cada migração em `supabase/migrations/`, gere de novo e troque o arquivo.

A trava de acesso (cada pessoa só vê o que é dela) fica no próprio banco. Veja [`supabase/README.md`](../../supabase/README.md).
