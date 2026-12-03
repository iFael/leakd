-- Conectores das plataformas (Etapa 5, Fase 1). A pessoa liga ao Leakd a conta onde o
-- app mora (código, hospedagem e banco) e o motor passa a ler o app também por dentro.
-- Tudo aqui é escrito só pelo servidor (papel do motor), depois que a própria plataforma
-- confirma que a conta é da pessoa. A pessoa só enxerga o que é dela, e nunca o acesso.

-- Conta de uma plataforma ligada ao Leakd.
create table public.platform_connections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  platform text not null check (platform in ('github', 'vercel', 'supabase')),
  -- O número da conta na plataforma: a instalação no GitHub e na Vercel, a organização no Supabase.
  external_account_id text not null check (char_length(external_account_id) between 1 and 200),
  -- O nome que a pessoa reconhece, como "iFael".
  account_label text not null check (char_length(account_label) between 1 and 200),
  -- O acesso guardado, criptografado pelo servidor com uma chave que não fica no banco.
  -- Vazio quando a plataforma dá acesso de curta duração a cada análise.
  sealed_access text check (
    sealed_access ~ '^v[0-9]+:[A-Za-z0-9+/=]+$' and char_length(sealed_access) <= 8192
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, platform, external_account_id),
  -- Permite que a ligação com o app prove que é do mesmo dono.
  unique (id, owner_id)
);

create index platform_connections_owner_id_idx on public.platform_connections (owner_id);

-- De onde o motor lê o app por dentro: o repositório (código), o projeto na hospedagem e
-- o banco. Um de cada tipo por app, sempre de uma conta do mesmo dono do app.
create table public.app_sources (
  app_id uuid not null,
  owner_id uuid not null,
  kind text not null check (kind in ('code', 'hosting', 'database')),
  connection_id uuid not null,
  -- O número do projeto na plataforma e o nome que a pessoa reconhece.
  external_project_id text not null check (char_length(external_project_id) between 1 and 200),
  project_label text not null check (char_length(project_label) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key (app_id, kind),
  foreign key (app_id, owner_id) references public.apps (id, owner_id) on delete cascade,
  foreign key (connection_id, owner_id)
    references public.platform_connections (id, owner_id) on delete cascade
);

create index app_sources_connection_id_idx on public.app_sources (connection_id);

-- Cada plataforma serve a um tipo de leitura só: o GitHub ao código, a Vercel à
-- hospedagem e o Supabase ao banco. A trava fica no banco, não só no servidor.
create function public.check_app_source_platform() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  connected_platform text;
begin
  select platform into connected_platform
  from public.platform_connections where id = new.connection_id;
  if (new.kind, connected_platform) not in (
    ('code', 'github'), ('hosting', 'vercel'), ('database', 'supabase')
  ) then
    raise exception 'A plataforma % não serve para ler %.', connected_platform, new.kind
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger app_sources_platform_matches_kind
  before insert or update on public.app_sources
  for each row execute function public.check_app_source_platform();

revoke all on function public.check_app_source_platform() from public, anon, authenticated;

alter table public.platform_connections enable row level security;
alter table public.app_sources enable row level security;

-- Quem não entrou não vê nada. Quem entrou vê as próprias contas ligadas, mas nunca o
-- acesso guardado, e não escreve nada: ligar e desligar passa sempre pelo servidor.
revoke all on public.platform_connections, public.app_sources from anon, authenticated;
grant select (id, owner_id, platform, account_label, created_at)
  on public.platform_connections to authenticated;
grant select on public.app_sources to authenticated;

create policy "Ver as próprias contas ligadas" on public.platform_connections
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Ver de onde os próprios apps são lidos" on public.app_sources
  for select to authenticated using (owner_id = (select auth.uid()));

-- O servidor liga, renova e desliga contas, e diz de onde cada app é lido.
grant select, insert, delete on public.platform_connections to leakd_motor;
grant update (account_label, sealed_access, updated_at) on public.platform_connections to leakd_motor;
grant select, insert, update, delete on public.app_sources to leakd_motor;

create policy "Motor lê as contas ligadas" on public.platform_connections
  for select to leakd_motor using (true);
create policy "Motor liga contas" on public.platform_connections
  for insert to leakd_motor with check (true);
create policy "Motor renova contas" on public.platform_connections
  for update to leakd_motor using (true) with check (true);
create policy "Motor desliga contas" on public.platform_connections
  for delete to leakd_motor using (true);

create policy "Motor lê de onde os apps são lidos" on public.app_sources
  for select to leakd_motor using (true);
create policy "Motor liga apps a projetos" on public.app_sources
  for insert to leakd_motor with check (true);
create policy "Motor troca o projeto de um app" on public.app_sources
  for update to leakd_motor using (true) with check (true);
create policy "Motor desliga apps de projetos" on public.app_sources
  for delete to leakd_motor using (true);

-- Prova de dono pela hospedagem: o domínio do app está num projeto da conta ligada.
alter table public.apps drop constraint apps_ownership_method_check;
alter table public.apps add constraint apps_ownership_method_check
  check (ownership_method in ('meta-tag', 'dns-txt', 'hosting'));

-- Análise pedida porque o código mudou, avisada pela própria plataforma.
alter table public.analyses drop constraint analyses_requested_by_check;
alter table public.analyses add constraint analyses_requested_by_check
  check (requested_by in ('person', 'monitor', 'code-change'));
