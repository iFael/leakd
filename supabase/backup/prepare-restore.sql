-- Prepara um Postgres vazio para receber a cópia: cria papéis e extensões que
-- a cópia usa, mas não carrega dentro dela.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
-- Mesmo sem restaurar privilégios, as políticas RLS referenciam o papel do motor.
create role leakd_motor nologin;

create schema extensions;
create extension pgcrypto with schema extensions;
create extension "uuid-ossp" with schema extensions;

-- A cópia recria o esquema public inteiro, então o vazio que vem no Postgres sai antes.
drop schema public;
