import type { Check, CheckContext, CheckReference } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable, passed } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { findGuide } from "../../guide/fix-guide";
import type { DatabaseSource } from "../../inside/inside-sources";
import {
  describeOpenReadFix,
  describeOpenWriteFix,
  describePublicBucketFix,
  describeRowSecurityFix,
  describeVisitorFunctionFix,
} from "./database-rules-guides";
import {
  MAXIMUM_FINDINGS,
  OPEN_POLICIES_CHECK_ID,
  OPEN_POLICY_PROBLEMS,
  PUBLIC_BUCKET_PROBLEM,
  PUBLIC_BUCKETS_CHECK_ID,
  ROW_SECURITY_CHECK_ID,
  TABLE_WITHOUT_ROW_SECURITY_PROBLEM,
  VISITOR_FUNCTION_PROBLEM,
  VISITOR_FUNCTIONS_CHECK_ID,
} from "./database-rules-problems";
import { appliesToVisitors, isUnrestricted, onlyReads } from "./open-policy";

interface Exposure {
  readonly problem: CheckProblem;
  readonly item: string;
}

const REFERENCES: readonly CheckReference[] = [
  { source: "owasp-top-10", code: "A01:2021" },
  { source: "lgpd", code: "art. 46" },
];

/** Confere as regras do banco lidas pelo conector; sem banco ligado, não se aplica. */
function checkDatabase(
  context: CheckContext,
  checkId: string,
  findExposures: (database: DatabaseSource) => readonly Exposure[],
): Promise<CheckOutcome> {
  const database = context.inside.database;
  if (database === undefined) return Promise.resolve(notApplicable("platform-not-connected"));
  const exposures = findExposures(database).slice(0, MAXIMUM_FINDINGS);
  if (exposures.length === 0) return Promise.resolve(passed());
  return Promise.resolve(
    failedWith(
      exposures.map(({ problem, item }) => createFinding(checkId, problem, { location: item })),
    ),
  );
}

function qualified(item: { readonly schema: string; readonly name: string }): string {
  return `${item.schema}.${item.name}`;
}

/** Tabelas que quem visita alcança e que não têm regras de acesso ligadas. */
export const rowSecurityCheck: Check = {
  id: ROW_SECURITY_CHECK_ID,
  title: "Regras de acesso ligadas nas tabelas do banco",
  category: "database",
  source: "database",
  references: REFERENCES,
  problems: [TABLE_WITHOUT_ROW_SECURITY_PROBLEM],
  run: (context) =>
    checkDatabase(context, ROW_SECURITY_CHECK_ID, (database) =>
      database.tables
        .filter((table) => table.isReachableByVisitors && !table.hasRowSecurity)
        .map((table) => ({ problem: TABLE_WITHOUT_ROW_SECURITY_PROBLEM, item: qualified(table) })),
    ),
  describeFix: describeRowSecurityFix,
};

/** Regras que valem para quem não fez login e não filtram nenhuma linha. */
export const openPoliciesCheck: Check = {
  id: OPEN_POLICIES_CHECK_ID,
  title: "Regras de acesso que filtram quem não fez login",
  category: "database",
  source: "database",
  references: REFERENCES,
  problems: Object.values(OPEN_POLICY_PROBLEMS),
  run: (context) => checkDatabase(context, OPEN_POLICIES_CHECK_ID, findOpenPolicies),
  describeFix: (finding: Finding) =>
    findGuide(
      {
        [OPEN_POLICY_PROBLEMS.read.id]: describeOpenReadFix,
        [OPEN_POLICY_PROBLEMS.write.id]: describeOpenWriteFix,
      },
      finding,
    ),
};

function findOpenPolicies(database: DatabaseSource): readonly Exposure[] {
  const reachable = new Set(
    database.tables.filter((table) => table.isReachableByVisitors).map(qualified),
  );
  const seen = new Set<string>();
  return database.policies.flatMap((policy) => {
    const table = `${policy.schema}.${policy.table}`;
    if (!reachable.has(table) || !appliesToVisitors(policy) || !isUnrestricted(policy)) return [];
    const problem = onlyReads(policy) ? OPEN_POLICY_PROBLEMS.read : OPEN_POLICY_PROBLEMS.write;
    // Uma linha por tabela e tipo de problema, mesmo com várias regras iguais.
    const key = `${problem.id} ${table}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ problem, item: table }];
  });
}

/** Funções que passam por cima das regras e que quem visita consegue chamar. */
export const visitorFunctionsCheck: Check = {
  id: VISITOR_FUNCTIONS_CHECK_ID,
  title: "Funções com poder total fechadas para quem não fez login",
  category: "database",
  source: "database",
  references: REFERENCES,
  problems: [VISITOR_FUNCTION_PROBLEM],
  run: (context) =>
    checkDatabase(context, VISITOR_FUNCTIONS_CHECK_ID, (database) =>
      database.functions
        .filter((fn) => fn.runsAsOwner && fn.isCallableByVisitors)
        .map((fn) => ({ problem: VISITOR_FUNCTION_PROBLEM, item: qualified(fn) })),
    ),
  describeFix: describeVisitorFunctionFix,
};

/** Pastas de arquivos abertas a quem tiver o link. */
export const publicBucketsCheck: Check = {
  id: PUBLIC_BUCKETS_CHECK_ID,
  title: "Pastas de arquivos do banco fechadas",
  category: "database",
  source: "database",
  references: REFERENCES,
  problems: [PUBLIC_BUCKET_PROBLEM],
  run: (context) =>
    checkDatabase(context, PUBLIC_BUCKETS_CHECK_ID, (database) =>
      database.buckets
        .filter((bucket) => bucket.isPublic)
        .map((bucket) => ({ problem: PUBLIC_BUCKET_PROBLEM, item: bucket.name })),
    ),
  describeFix: describePublicBucketFix,
};
