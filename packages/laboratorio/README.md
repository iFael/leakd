# @leakd/laboratorio

O laboratório do Leakd: sites de exemplo que imitam apps reais, com e sem falhas, para provar o motor de ponta a ponta sem tocar em nenhum app de verdade.

## Como funciona

- Cada site (`LabSite`) é escrito só com dados: as páginas por caminho, os cabeçalhos, os cookies, os registros de DNS, as tecnologias que a detecção deve achar e os problemas que a análise deve apontar (`expectedFindings`). Nenhum problema além desses pode aparecer: é assim que se prova que não há alarme falso.
- Um site com `isSecure` abre com HTTPS, usando um certificado de teste criado na hora para a própria máquina (nunca salvo no repositório).
- `startLabSite` sobe o site na própria máquina, numa porta sorteada. Os testes conversam com ele pelo cliente de laboratório da sonda (`@leakd/sonda/testing`), que é o cliente de verdade com a única diferença de enxergar a própria máquina.
- `createLabDnsClient` responde ao DNS só pelo site de exemplo.
- Todo site da lista `LAB_SITES` passa automaticamente por todos os testes de ponta a ponta. Site novo entra na lista e já é testado.

## Sites de hoje

| Site                      | O que imita                                                             |
| ------------------------- | ----------------------------------------------------------------------- |
| `plain-site`              | Site simples, sem pistas de tecnologia                                  |
| `next-supabase-on-vercel` | Next.js na Vercel, com banco e login no Supabase                        |
| `firebase-spa-on-netlify` | Página única na Netlify, com Firebase e Analytics                       |
| `wordpress-on-apache`     | WordPress num servidor Apache com PHP                                   |
| `vite-dev-server`         | App publicado por engano em modo de desenvolvimento                     |
| `s3-behind-cloudfront`    | Site na Amazon, com imagens no S3 e CloudFront                          |
| `leaky-bundle-site`       | Chave secreta no código, mapas publicados e biblioteca sem trava        |
| `forgotten-files-site`    | .env, pasta .git, documentação da API e phpinfo esquecidos no ar        |
| `careless-api-site`       | API que libera qualquer site com o login junto e mostra a pilha de erro |
| `well-protected-site`     | O site certo: nenhuma verificação pode acusar nada                      |

## Regras

- Só os testes podem usar este pacote. O lint barra qualquer outro uso.
- Nenhum dado real: nomes, chaves e endereços são inventados.

## Como testar

`pnpm test` na raiz (ou dentro desta pasta). Cobertura mínima: 90%.
