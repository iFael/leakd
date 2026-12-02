-- Prova de que o app é da pessoa. O Leakd só analisa um app depois que o dono mostra
-- que manda nele, colocando um código único no site ou no domínio.

-- O código de cada app: "lkd-" e 32 caracteres sorteados. Nasce sozinho no banco e a
-- pessoa não consegue escolher nem trocar o próprio código.
alter table public.apps
  add column ownership_token text not null unique
    default 'lkd-' || replace(gen_random_uuid()::text, '-', '')
    check (ownership_token ~ '^lkd-[0-9a-f]{32}$'),
  -- Por onde a prova foi achada e quando. Só o motor muda essas duas colunas.
  add column ownership_method text check (ownership_method in ('meta-tag', 'dns-txt')),
  add column ownership_verified_at timestamptz,
  add constraint apps_ownership_proof_complete
    check ((ownership_method is null) = (ownership_verified_at is null));

-- Papel do motor de análise: o servidor do Leakd entra no banco com ele para registrar
-- o que conferiu. Enxerga só o que precisa e não apaga nada. Nasce sem senha: o dono do
-- projeto define a senha direto no painel do Supabase, e ela nunca entra no repositório.
create role leakd_motor with login connection limit 10;
grant usage on schema public to leakd_motor;
grant select (id, owner_id, address, ownership_token, ownership_method, ownership_verified_at)
  on public.apps to leakd_motor;
grant update (ownership_method, ownership_verified_at) on public.apps to leakd_motor;

create policy "Motor lê os apps" on public.apps
  for select to leakd_motor using (true);
create policy "Motor registra a prova" on public.apps
  for update to leakd_motor using (true) with check (true);
