import type { DatabasePolicy, DatabaseSource } from "../../inside/inside-sources";

/** Os papéis do Supabase que valem para quem visita o app sem login. */
const VISITOR_ROLES = new Set(["anon", "public"]);

/** Uma expressão que aceita qualquer linha: só "true", com ou sem parênteses e espaços. */
function acceptsAnyRow(expression: string | null): boolean {
  if (expression === null) return false;
  return expression.replaceAll(/[\s()]/g, "").toLowerCase() === "true";
}

/** A regra vale para quem não fez login. */
export function appliesToVisitors(policy: DatabasePolicy): boolean {
  return policy.roles.some((role) => VISITOR_ROLES.has(role.toLowerCase()));
}

/**
 * A regra não filtra nada: deixa ler, mudar ou apagar qualquer linha (USING true) ou
 * gravar qualquer linha nova (WITH CHECK true num INSERT).
 */
export function isUnrestricted(policy: DatabasePolicy): boolean {
  if (policy.command === "insert") return acceptsAnyRow(policy.checkExpression);
  return acceptsAnyRow(policy.usingExpression);
}

/** Só ler é menos grave do que poder escrever. */
export function onlyReads(policy: DatabasePolicy): boolean {
  return policy.command === "select";
}

/**
 * A tabela tem regras de acesso ligadas e quem visita lê por uma regra que filtra as
 * linhas: o que aparece sem login foi liberado de propósito (como produtos publicados).
 */
export function isFilteredForVisitors(
  database: DatabaseSource,
  schema: string,
  table: string,
): boolean {
  const known = database.tables.find((item) => item.schema === schema && item.name === table);
  if (known?.hasRowSecurity !== true) return false;
  const reading = database.policies.filter(
    (policy) =>
      policy.schema === schema &&
      policy.table === table &&
      (policy.command === "select" || policy.command === "all") &&
      appliesToVisitors(policy),
  );
  return reading.length > 0 && !reading.some(isUnrestricted);
}
