# @leakd/vigia

O vigia semanal. Roda todo dia na tarefa `vigilancia` do GitHub (`.github/workflows/vigilancia.yml`) e usa o acesso próprio do motor ao banco (`leakd_motor`).

## O que cada rodada faz

1. **Apps vencidos:** pega até 60 apps vigiados, com prova de dono, cuja última análise do vigia tem mais de 7 dias e que não têm análise rodando.
2. **Prova de dono:** confere de novo. Se o código sumiu, a prova é apagada, a vigilância para e o dono recebe um e-mail. Se não deu para conferir agora, a vez fica registrada e o app volta na semana seguinte.
3. **Análise:** roda a mesma análise do botão "Começar a verificação" (`@leakd/execucao`), três apps por vez. Quando o app tem plataformas ligadas (código, hospedagem, banco), olha também por dentro, sempre só lendo.
4. **Problema novo:** compara com a análise anterior e, se apareceu problema novo, manda um e-mail ao dono (se ele não desligou esse aviso).
5. **Resumo semanal:** às segundas (horário de Brasília), para quem pediu, com a nota de cada app.
6. **Registros:** apaga os registros do sistema com mais de 30 dias e confere os erros das últimas 24 horas. Mais de 25 erros, ou banco fora do ar, fazem a tarefa falhar, e o GitHub avisa por e-mail.

## Segurança

- O registro da tarefa é público: só mostra contagens, nunca endereço, nome ou e-mail.
- O e-mail do dono só sai do banco para quem tem app provado e vigiado (`monitored_owner_email`).
- Cada e-mail vai com uma chave de repetição (`Idempotency-Key`), então rodar de novo não manda o mesmo aviso duas vezes.
- Todo texto que vem de pessoas é escapado no HTML do e-mail.

## Configuração

| Nome                                                      | O que é                                                                                                                    |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `MOTOR_BANCO_URL`                                         | Endereço do banco com o usuário `leakd_motor` (segredo)                                                                    |
| `RESEND_CHAVE`                                            | Chave do Resend só para envio pelo `leakd.com.br` (segredo)                                                                |
| `SITE_URL`                                                | Endereço do site, usado nos links dos e-mails                                                                              |
| `COFRE_CONECTORES_CHAVE`                                  | Chave do cofre que abre os acessos guardados (segredo). Sem ela, o vigia olha só de fora                                   |
| `GITHUB_APP_SLUG`, `GITHUB_APP_CLIENT_ID`                 | Nome curto e Client ID do app do Leakd no GitHub (públicos)                                                                |
| `GITHUB_APP_PRIVATE_KEY`                                  | Chave privada do app do GitHub, no segredo `APP_GITHUB_CHAVE_PRIVADA`. O vigia só lê: não recebe o segredo que liga contas |
| `VERCEL_INTEGRATION_SLUG`, `VERCEL_INTEGRATION_CLIENT_ID` | Nome curto e Client ID da integração do Leakd na Vercel (públicos)                                                         |
| `VERCEL_INTEGRATION_CLIENT_SECRET`                        | Segredo da integração da Vercel, no segredo `VERCEL_INTEGRACAO_SEGREDO`. Pede o acesso de 1 hora a cada leitura            |
| `SUPABASE_OAUTH_CLIENT_ID`                                | Client ID do app do Leakd no Supabase, na variável `SUPABASE_OAUTH_CLIENT_ID` (público)                                    |
| `SUPABASE_OAUTH_CLIENT_SECRET`                            | Segredo do app do Supabase, no segredo `SUPABASE_INTEGRACAO_SEGREDO`. Renova o acesso de leitura a cada rodada             |

Para rodar na mão: na aba Actions do GitHub, tarefa `vigilancia`, botão "Run workflow".
