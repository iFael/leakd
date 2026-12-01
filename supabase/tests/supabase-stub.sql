-- Imita o mínimo do Supabase num Postgres comum, só para os testes:
-- os papéis, o esquema auth e as permissões padrão que o Supabase dá às tabelas novas.
-- Nunca roda no banco de verdade.

create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema auth;
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);

-- Igual ao Supabase: o usuário da requisição vem do token de login.
create function auth.uid() returns uuid
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

-- O Supabase libera tudo nas tabelas novas do esquema public; a migração tem que fechar.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
