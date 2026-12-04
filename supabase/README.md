# Banco de dados

O Leakd usa o Supabase (plano gratuito, servidor em São Paulo) para o banco e o login.

## Pastas

- `migrations/`: cada mudança no banco, em ordem. Com elas dá para recriar o banco do zero. Uma mudança já aplicada nunca é editada: a correção vem numa migração nova.
- `tests/`: os testes da trava de acesso. Rodam num Postgres descartável, nunca no banco de verdade.
- `backup/`: a cópia de segurança diária e as conferências do banco (veja abaixo).
- `deploy/`: o programa que aplica as migrações no banco de verdade (veja abaixo).

## A trava de acesso

Todas as tabelas têm Row Level Security: cada pessoa só enxerga e muda o que é dela.

| Tabela                 | O que guarda                                                        | Quem entrou pode                                                           |
| ---------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `profiles`             | A conta (nome, boas-vindas, avisos)                                 | Ver e mudar a própria conta                                                |
| `apps`                 | Os apps vigiados                                                    | Ver, cadastrar, mudar e apagar os próprios apps                            |
| `analyses`             | O resultado de cada verificação                                     | Só ver as próprias. Quem escreve é o motor (Etapa 4)                       |
| `system_events`        | Registros do sistema (logs), por 30 dias                            | Nada. Só o servidor do Leakd registra                                      |
| `platform_connections` | As contas de plataforma ligadas (GitHub, Vercel, Supabase)          | Ver as próprias, nunca o acesso guardado. Quem liga e desliga é o servidor |
| `app_sources`          | De onde cada app é lido por dentro (repositório, hospedagem, banco) | Só ver os próprios. Quem escreve é o servidor                              |

Cada app pode ter no máximo 6 análises por hora; a sétima é recusada pelo próprio banco.

O acesso de uma conta ligada (`sealed_access`) fica criptografado pelo servidor, com uma chave que não fica no banco (`CONNECTOR_VAULT_KEY` na Vercel e `COFRE_CONECTORES_CHAVE` no GitHub). Quando a plataforma dá acesso de curta duração a cada análise, como o GitHub e a Vercel, nada fica guardado. Cada plataforma só serve a um tipo de leitura (GitHub ao código, Vercel à hospedagem, Supabase ao banco), e um app só é lido por contas do mesmo dono: as duas travas ficam no próprio banco.

Quem não entrou não acessa nenhuma tabela. Apagar o login apaga a conta, os apps, as análises e as contas ligadas da pessoa.

Para excluir a conta (LGPD), quem entrou chama a função `delete_own_account()`. Ela só apaga o login de quem chamou, lido do próprio login, e nunca de outra pessoa.

## Como testar

```bash
supabase/tests/run.sh
```

Precisa do Postgres 16 ou mais novo e do GnuPG instalados. A verificação `qualidade` roda o mesmo teste em todo PR, incluindo a criação e a restauração da cópia com as migrações atuais e dados fictícios, além da recusa de uma senha incorreta.

## Mudanças no banco

Uma migração nova entra no banco de verdade sozinha: quando o PR dela entra na `dev`, a tarefa `banco-atualizado` do GitHub roda `deploy/apply-migrations.sh`. Por isso um PR que mexe em `migrations/` só entra com a liberação do dono do projeto.

O programa primeiro confere se o histórico do banco bate com o repositório. Se o banco tiver uma migração que não existe aqui, ou se faltar uma migração mais antiga que a última aplicada, ele para sem mudar nada. Cada migração entra numa transação junto com o registro dela no histórico: ou entra inteira, ou não entra.

O nome do arquivo segue o formato `AAAAMMDDHHMMSS_nome.sql`. O segredo `BANCO_URL_MIGRACOES` fica no ambiente `producao` do GitHub, que só aceita a branch `dev`. Os testes (`tests/run.sh`) usam o mesmo programa para montar o banco descartável.

## Cuidados diários com o banco

A tarefa `cuidados-do-banco` do GitHub roda todo dia às 3h17 (horário de Brasília) e também pode ser rodada na mão, na aba Actions. Se algo falhar, o GitHub manda um e-mail.

1. **Banco acordado:** acessa o banco como o site faz. O plano grátis dorme depois de 7 dias sem uso.
2. **Cópia de segurança:** copia as contas e os dados das pessoas com o papel `backup_reader`, que só lê, e tranca o arquivo com senha (AES-256).
3. **Guarda fora do Supabase:** envia a cópia para a Backblaze (bucket `leakd-copias-banco`), que apaga cada cópia depois de 30 dias.
4. **Teste de restauração:** baixa a cópia que acabou de ser guardada, abre com a senha, restaura num Postgres descartável e confere que cada tabela tem o mesmo número de linhas do banco. O ambiente descartável prepara os papéis referenciados pelas políticas RLS (incluindo `leakd_motor`), sem acesso de login.
5. **Alarme de limite:** falha se o tamanho do banco ou o número de contas passar de 80% do plano grátis.

O registro da tarefa é público, então nenhum passo mostra dados do banco.

As chaves ficam nos segredos do repositório, nunca no código: `SUPABASE_CHAVE_PUBLICA` (a chave pública que o site usa), `BANCO_URL_COPIA` (acesso do `backup_reader`), `COPIA_SENHA` (senha que tranca as cópias), `B2_KEY_ID` e `B2_APPLICATION_KEY` (chave da Backblaze que só pode ler e gravar nesse bucket). Sem a `COPIA_SENHA` as cópias não abrem: ela também fica guardada fora do GitHub, com o dono do projeto.

### Restaurar uma cópia

Baixe o arquivo da Backblaze e rode, com o Postgres 17 instalado:

```bash
BACKUP_PASSPHRASE='senha das cópias' supabase/backup/check-restore.sh leakd-banco-AAAA-MM-DD.tar.gpg
```

Isso prova que a cópia abre. Para voltar os dados para o Supabase, abra o arquivo com `gpg --decrypt` e use `pg_restore` no banco de destino.
