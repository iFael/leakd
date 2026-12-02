-- O histórico de migrações que o Supabase mantém, para testar o aplicador num banco descartável.
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key,
  statements text[],
  name text
);
