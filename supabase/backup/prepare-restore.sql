-- Prepara um Postgres vazio para receber a cópia: cria o que o Supabase já traz pronto
-- (papéis e extensões) e que a cópia usa, mas não carrega dentro dela.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema extensions;
create extension pgcrypto with schema extensions;
create extension "uuid-ossp" with schema extensions;

-- A cópia recria o esquema public inteiro, então o vazio que vem no Postgres sai antes.
drop schema public;
