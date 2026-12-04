/**
 * Esquemas do próprio Supabase e do Postgres. As regras deles são do Supabase, não do
 * app da pessoa, e ficam de fora.
 */
const PLATFORM_SCHEMAS = [
  "pg_catalog",
  "information_schema",
  "pg_toast",
  "auth",
  "storage",
  "extensions",
  "realtime",
  "_realtime",
  "graphql",
  "graphql_public",
  "vault",
  "supabase_functions",
  "supabase_migrations",
  "net",
  "pgsodium",
  "pgsodium_masks",
  "cron",
  "pgbouncer",
  "_analytics",
  "pgmq",
] as const;

const SCHEMA_LIST = PLATFORM_SCHEMAS.map((schema) => `'${schema}'`).join(", ");

/** O esquema que a API pública do Supabase mostra por padrão a quem visita o app. */
const PUBLIC_SCHEMA = "'public'";
const VISITOR_ROLES = ["anon", "authenticated"] as const;

function visitorCan(check: (role: string) => string): string {
  return VISITOR_ROLES.map((role) => check(`'${role}'`)).join(" or ");
}

const TABLES = `
  select n.nspname as schema, c.relname as name, c.relrowsecurity as has_row_security,
    (n.nspname = ${PUBLIC_SCHEMA} and (${visitorCan(
      (role) => `pg_catalog.has_table_privilege(${role}, c.oid, 'SELECT,INSERT,UPDATE,DELETE')`,
    )})) as is_reachable
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r', 'p') and n.nspname not in (${SCHEMA_LIST})
    and n.nspname not like 'pg\\_%'
  order by 1, 2 limit 2000`;

const POLICIES = `
  select p.schemaname as schema, p.tablename as table_name, p.policyname as name,
    p.cmd as command, p.roles::text[] as roles,
    left(p.qual, 2000) as using_expression, left(p.with_check, 2000) as check_expression
  from pg_catalog.pg_policies p
  where p.schemaname not in (${SCHEMA_LIST})
  order by 1, 2, 3 limit 5000`;

const FUNCTIONS = `
  select n.nspname as schema, f.proname as name, f.prosecdef as runs_as_owner,
    (${visitorCan((role) => `pg_catalog.has_function_privilege(${role}, f.oid, 'EXECUTE')`)})
      as is_callable
  from pg_catalog.pg_proc f
  join pg_catalog.pg_namespace n on n.oid = f.pronamespace
  where n.nspname = ${PUBLIC_SCHEMA} and f.prokind = 'f'
    and not exists (
      select 1 from pg_catalog.pg_depend d where d.objid = f.oid and d.deptype = 'e'
    )
  order by 1, 2 limit 2000`;

function asJsonList(query: string): string {
  return `coalesce((select pg_catalog.json_agg(row_data) from (${query}) row_data), '[]'::json)`;
}

/**
 * A consulta das regras do banco. Só lê o catálogo do Postgres (tabelas, regras e funções),
 * nunca o conteúdo das tabelas, e roda pelo usuário só de leitura do Supabase.
 */
export const DATABASE_RULES_QUERY = `select pg_catalog.json_build_object(
  'tables', ${asJsonList(TABLES)},
  'policies', ${asJsonList(POLICIES)},
  'functions', ${asJsonList(FUNCTIONS)}
) as reading`;
