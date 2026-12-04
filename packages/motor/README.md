# @leakd/motor

O coração do Leakd: as verificações de segurança e o cálculo da nota de 0 a 100. Não depende de nenhuma tela nem de nenhuma plataforma, para poder ser usado pelo site, pelo terminal (`npx leakd`) e pelos assistentes de IA.

## O que tem aqui

- `Check`: o formato de toda verificação. Diz em que regra se apoia (OWASP ou LGPD), roda só com o que recebe (`CheckContext`) e explica como resolver (`FixGuide`).
- `CheckOutcome`: o resultado de uma verificação, sempre um de quatro: passou, achou problema, não se aplica ou não deu para verificar.
- `Finding`: um problema encontrado, com a gravidade (`critical`, `high`, `medium` ou `low`). A prova (`SafeEvidence`) só nasce por `maskSecret` ou `describeEvidence`, para nunca guardar uma chave ou um dado pessoal inteiro.
- `WebClient`: o contrato da única porta do motor para a internet. Só leitura.
- `isBotChallenge` e `refuseBotChallenges`: reconhecem o desafio da proteção contra robôs de um app (Cloudflare, Vercel). Um desafio não é a resposta do app: nunca conta como "fechado" nem como "não existe", e a verificação sai "não deu para verificar" (`blocked-by-app`).
- `BrowserClient`: o contrato de um navegador de verdade (o `@leakd/navegador`), para telas que só aparecem com o JavaScript do app.
- `DnsClient`: o contrato da porta do motor para o DNS, usada para conferir domínio, e-mail e subdomínios.
- Detecção de tecnologias: `collectSnapshot` visita a página só lendo e junta as pistas (cabeçalhos, nomes de cookies, endereços citados, scripts do próprio app e apelidos no DNS). `detectTechnologies` compara essas pistas com o `TECHNOLOGY_CATALOG`, que é só dados: tecnologia nova entra com uma ficha nova, sem mexer no código da detecção.
- `CheckModule` e `selectChecks`: as verificações gerais rodam em todo app; as de um módulo (Supabase, Firebase, Amazon S3...) só rodam quando a tecnologia dele foi encontrada.
- `runChecks`: roda as verificações com tempo máximo cada uma e sem pesar no app. Uma verificação que trava ou quebra vira "não deu para verificar", sem derrubar as outras.
- `summarizeReports` e `calculateScore`: a nota de 0 a 100, que conta só o que foi verificado de verdade. O que não deu para verificar aparece separado.
- `Result`: sucesso ou falha com motivo, em vez de erros soltos.
- `analyzeApp`: a análise de ponta a ponta. Visita a página uma vez, descobre as tecnologias e roda as verificações que se aplicam. Cada verificação recebe a página já lida (`site`), para não pedir a mesma coisa de novo ao app.
- `InsideSources`: o que os conectores leram do app por dentro (código, hospedagem e banco), já no formato do Leakd. O motor não sabe de que plataforma veio cada parte. Cada verificação diz de onde olha o app (`source`): de fora, pela página (`site`), ou por dentro (`code`, `hosting` ou `database`). Uma verificação por dentro cuja plataforma não está ligada não roda e aparece como "não se aplica" (`platform-not-connected`).
- `checks/`: as verificações, uma pasta para cada. Cada uma lista os problemas que sabe apontar (`problems`) e tem um guia para cada problema. O teste do catálogo confere que todo problema tem guia completo, que toda instrução para a IA termina pedindo para não mexer no resto do app e que nenhum texto promete segurança total.
- `GENERAL_CHECKS` e `CHECK_MODULES`: o catálogo. Verificação nova entra numa pasta nova e numa linha do catálogo.

## Como usar

```ts
import { analyzeApp, summarizeReports } from "@leakd/motor";

const analysis = await analyzeApp({ target, web, dns, signal });
if (analysis.status === "completed") {
  const summary = summarizeReports(analysis.reports);
}
```

## Como testar

`pnpm test` na raiz (ou dentro desta pasta). Cobertura mínima: 90%.
