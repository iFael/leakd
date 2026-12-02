# @leakd/motor

O coração do Leakd: as verificações de segurança e o cálculo da nota de 0 a 100. Não depende de nenhuma tela nem de nenhuma plataforma, para poder ser usado pelo site, pelo terminal (`npx leakd`) e pelos assistentes de IA.

## O que tem aqui

- `Check`: o formato de toda verificação. Diz em que regra se apoia (OWASP ou LGPD), roda só com o que recebe (`CheckContext`) e explica como resolver (`FixGuide`).
- `CheckOutcome`: o resultado de uma verificação, sempre um de quatro: passou, achou problema, não se aplica ou não deu para verificar.
- `Finding`: um problema encontrado, com a gravidade (`critical`, `high`, `medium` ou `low`). A prova (`SafeEvidence`) só nasce por `maskSecret` ou `describeEvidence`, para nunca guardar uma chave ou um dado pessoal inteiro.
- `WebClient`: o contrato da única porta do motor para a internet. Só leitura.
- `DnsClient`: o contrato da porta do motor para o DNS, usada para conferir domínio, e-mail e subdomínios.
- Detecção de tecnologias: `collectSnapshot` visita a página só lendo e junta as pistas (cabeçalhos, nomes de cookies, endereços citados, scripts do próprio app e apelidos no DNS). `detectTechnologies` compara essas pistas com o `TECHNOLOGY_CATALOG`, que é só dados: tecnologia nova entra com uma ficha nova, sem mexer no código da detecção.
- `CheckModule` e `selectChecks`: as verificações gerais rodam em todo app; as de um módulo (Supabase, Firebase, Amazon S3...) só rodam quando a tecnologia dele foi encontrada.
- `runChecks`: roda as verificações com tempo máximo cada uma e sem pesar no app. Uma verificação que trava ou quebra vira "não deu para verificar", sem derrubar as outras.
- `summarizeReports` e `calculateScore`: a nota de 0 a 100, que conta só o que foi verificado de verdade. O que não deu para verificar aparece separado.
- `Result`: sucesso ou falha com motivo, em vez de erros soltos.

## Como usar

```ts
import {
  collectSnapshot,
  detectTechnologies,
  runChecks,
  selectChecks,
  summarizeReports,
} from "@leakd/motor";

const snapshot = await collectSnapshot({ target, web, dns, signal });
const detected = snapshot.isSuccess ? detectTechnologies(snapshot.value) : [];
const checks = selectChecks({ generalChecks, modules, detected });
const reports = await runChecks({ checks, context, timeLimitPerCheckMs, concurrency });
const summary = summarizeReports(reports);
```

## Como testar

`pnpm test` na raiz (ou dentro desta pasta). Cobertura mínima: 90%.
