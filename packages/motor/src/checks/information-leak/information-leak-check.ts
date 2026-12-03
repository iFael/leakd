import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { MISSING_PAGE_PATH } from "../development-pages/development-page-catalog";
import { describeInformationLeakFix } from "./information-leak-guides";
import {
  INFORMATION_LEAK_CHECK_ID as CHECK_ID,
  INFORMATION_LEAK_PROBLEMS as PROBLEMS,
} from "./information-leak-problems";

/** Cabeçalhos que contam o programa do servidor. Só conta quando trazem a versão. */
const VERSION_HEADERS = ["server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version"];
const VERSION_NUMBER = /\d{1,4}\.\d{1,4}/;

/** Sinais de que a página de erro mostra o funcionamento interno. Tamanhos limitados. */
const ERROR_DETAIL_SIGNS: readonly RegExp[] = [
  /Traceback \(most recent call last\)/,
  /\bat [\w$.<>]{1,200} \([^()\s]{1,300}\.(?:js|ts|mjs|cjs):\d{1,6}:\d{1,6}\)/,
  /\bat (?:java|org|com|javax)\.[\w$.]{1,200}\([\w$]{1,100}\.java:\d{1,6}\)/,
  /<b>(?:Warning|Fatal error|Notice)<\/b>:[^\n]{0,300} on line <b>\d{1,6}<\/b>/,
  /Microsoft \.NET Framework Version:\d/,
  /\bSQLSTATE\[\w{1,10}\]|You have an error in your SQL syntax/,
];

/** Versão do servidor exposta e páginas de erro com detalhes internos. */
export const informationLeakCheck: Check = {
  id: CHECK_ID,
  title: "Sem informação demais",
  category: "exposure",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A05:2021" },
    { source: "owasp-secure-headers", code: "Server" },
  ],
  problems: Object.values(PROBLEMS),
  run: checkInformationLeak,
  describeFix: describeInformationLeakFix,
};

async function checkInformationLeak(context: CheckContext): Promise<CheckOutcome> {
  const findings: Finding[] = [...findServerVersion(context)];
  const errorPage = await findErrorDetails(context);
  if (errorPage !== undefined) findings.push(errorPage);
  return failedWith(findings);
}

function findServerVersion(context: CheckContext): Finding[] {
  for (const name of VERSION_HEADERS) {
    const value = context.site.headers[name];
    if (value !== undefined && VERSION_NUMBER.test(value)) {
      return [createFinding(CHECK_ID, PROBLEMS.serverVersion, { location: name })];
    }
  }
  return [];
}

/** Uma página que não existe: a resposta de erro não pode mostrar detalhes internos. */
async function findErrorDetails(context: CheckContext): Promise<Finding | undefined> {
  const url = new URL(MISSING_PAGE_PATH, context.site.url).href;
  const answer = await context.web.fetch({ url }, context.signal);
  if (!answer.isSuccess) return undefined;
  const body = answer.value.body.slice(0, 200_000);
  const isDetailed = ERROR_DETAIL_SIGNS.some((sign) => sign.test(body));
  return isDetailed ? createFinding(CHECK_ID, PROBLEMS.errorDetails, { location: url }) : undefined;
}
