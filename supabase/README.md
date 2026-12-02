# Banco de dados

O Leakd usa o Supabase (plano gratuito, servidor em São Paulo) para o banco e o login.

## Pastas

- `migrations/`: cada mudança no banco, em ordem. Com elas dá para recriar o banco do zero. Uma mudança já aplicada nunca é editada: a correção vem numa migração nova.
- `tests/`: os testes da trava de acesso. Rodam num Postgres descartável, nunca no banco de verdade.

## A trava de acesso

Todas as tabelas têm Row Level Security: cada pessoa só enxerga e muda o que é dela.

| Tabela     | O que guarda                    | Quem entrou pode                                     |
| ---------- | ------------------------------- | ---------------------------------------------------- |
| `profiles` | A conta (nome, boas-vindas)     | Ver e mudar a própria conta                          |
| `apps`     | Os apps vigiados                | Ver, cadastrar, mudar e apagar os próprios apps      |
| `analyses` | O resultado de cada verificação | Só ver as próprias. Quem escreve é o motor (Etapa 4) |

Quem não entrou não acessa nenhuma tabela. Apagar o login apaga a conta, os apps e as análises da pessoa.

Para excluir a conta (LGPD), quem entrou chama a função `delete_own_account()`. Ela só apaga o login de quem chamou, lido do próprio login, e nunca de outra pessoa.

## Como testar

```bash
supabase/tests/run.sh
```

Precisa do Postgres 16 ou mais novo instalado. A verificação `qualidade` roda o mesmo teste em todo PR.
