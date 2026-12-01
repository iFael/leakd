# @leakd/dados

A camada de acesso aos dados do Leakd: contas, apps e análises.

- `src/contract/`: o contrato que as telas usam (`AccountStore`, `AppStore`, `AnalysisStore`). Não sabe nada de Supabase.
- `src/supabase/`: a tradução entre o banco do Supabase e o contrato. Trocar de fornecedor é escrever outra pasta como esta, sem mexer nas telas.

O arquivo `database.generated.ts` é gerado a partir do banco. Depois de cada migração em `supabase/migrations/`, gere de novo e troque o arquivo.

A trava de acesso (cada pessoa só vê o que é dela) fica no próprio banco. Veja [`supabase/README.md`](../../supabase/README.md).
