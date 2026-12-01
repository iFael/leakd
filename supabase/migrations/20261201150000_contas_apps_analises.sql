-- Contas, apps e análises do Leakd.
-- Regra de ouro: cada pessoa só enxerga e muda o que é dela. A trava fica no próprio
-- banco (Row Level Security), então vale mesmo que alguém chame o banco direto.

-- Conta: os dados de quem usa o Leakd. Nasce sozinha quando a pessoa cria o login.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  has_seen_welcome boolean not null default false,
  created_at timestamptz not null default now()
);

-- App vigiado: o endereço que a pessoa quer verificar.
create table public.apps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  address text not null check (address ~ '^https?://' and char_length(address) <= 2048),
  is_monitored boolean not null default false,
  created_at timestamptz not null default now(),
  unique (owner_id, address),
  -- Permite que a análise prove que o app é do mesmo dono.
  unique (id, owner_id)
);

-- Análise: o resultado de uma verificação. Só o motor (Etapa 4) escreve aqui.
create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null,
  owner_id uuid not null,
  status text not null check (status in ('scanning', 'completed', 'unreachable')),
  score smallint check (score between 0 and 100),
  findings jsonb not null default '[]'::jsonb check (jsonb_typeof(findings) = 'array'),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  -- A análise sempre pertence ao mesmo dono do app.
  foreign key (app_id, owner_id) references public.apps (id, owner_id) on delete cascade,
  -- Nota só existe quando a análise terminou.
  check ((status = 'completed') = (score is not null))
);

create index apps_owner_id_idx on public.apps (owner_id);
create index analyses_owner_id_idx on public.analyses (owner_id);
create index analyses_app_id_started_at_idx on public.analyses (app_id, started_at desc);

-- Liga a trava nas três tabelas. Sem uma regra que libere, ninguém vê nada.
alter table public.profiles enable row level security;
alter table public.apps enable row level security;
alter table public.analyses enable row level security;

-- Quem não entrou não acessa nenhuma tabela.
revoke all on public.profiles, public.apps, public.analyses from anon;

-- Quem entrou só recebe o mínimo que cada tela precisa.
revoke all on public.profiles, public.apps, public.analyses from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, has_seen_welcome) on public.profiles to authenticated;
grant select, delete on public.apps to authenticated;
grant insert (name, address, is_monitored) on public.apps to authenticated;
grant update (name, is_monitored) on public.apps to authenticated;
grant select on public.analyses to authenticated;

create policy "Ver a própria conta" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Mudar a própria conta" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Ver os próprios apps" on public.apps
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Cadastrar app para si" on public.apps
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Mudar os próprios apps" on public.apps
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Apagar os próprios apps" on public.apps
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "Ver as próprias análises" on public.analyses
  for select to authenticated using (owner_id = (select auth.uid()));

-- Funções internas ficam num esquema que a internet não enxerga.
create schema private;
revoke all on schema private from public, anon, authenticated;

-- Cria a conta assim que o login é criado. Roda com permissão do dono do banco,
-- com caminho de busca vazio para não ser enganada por objetos com o mesmo nome.
create function private.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100));
  return new;
end;
$$;

revoke all on function private.create_profile_for_new_user() from public, anon, authenticated;

create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function private.create_profile_for_new_user();
