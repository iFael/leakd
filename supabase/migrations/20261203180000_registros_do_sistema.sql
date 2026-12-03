-- Registros do sistema (logs). Cada evento importante do Leakd vira uma linha no mesmo
-- formato: quando, de onde, o quê, como terminou e quanto tempo levou. Nunca entra dado
-- pessoal nem endereço de app: só nomes de evento, motivos curtos e ids sorteados.
-- Ficam guardados por 30 dias.

create table public.system_events (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  -- De onde veio: o site ou o vigia semanal.
  source text not null check (source in ('web', 'monitor')),
  level text not null check (level in ('info', 'warn', 'error')),
  -- O que aconteceu, ex.: "analysis.finished", "alert-email.sent".
  event text not null check (event ~ '^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){0,3}$' and char_length(event) <= 60),
  -- Como terminou, ex.: "completed", "access-blocked".
  outcome text check (outcome ~ '^[a-z][a-z0-9-]{0,39}$'),
  duration_ms integer check (duration_ms between 0 and 86400000),
  -- Detalhes curtos e conferidos pelo registrador (ex.: id da análise, contagens).
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 2048)
);

create index system_events_occurred_at_idx on public.system_events (occurred_at);

-- Ninguém de fora lê nem escreve. Só o servidor do Leakd, com o papel do motor, registra.
alter table public.system_events enable row level security;
revoke all on public.system_events from public, anon, authenticated;

grant insert (source, level, event, outcome, duration_ms, details)
  on public.system_events to leakd_motor;
-- O vigia lê só o necessário para o alarme diário (quantos erros, de quê, quando).
grant select (occurred_at, source, level, event) on public.system_events to leakd_motor;

create policy "Motor registra eventos" on public.system_events
  for insert to leakd_motor with check (true);
create policy "Motor confere os erros" on public.system_events
  for select to leakd_motor using (true);

-- Apaga os registros com mais de 30 dias. O vigia chama todo dia. Devolve quantos apagou.
create function public.prune_system_events() returns bigint
language sql
security definer
set search_path = ''
as $$
  with removed as (
    delete from public.system_events
    where occurred_at < now() - interval '30 days'
    returning 1
  )
  select count(*) from removed;
$$;

revoke all on function public.prune_system_events() from public, anon, authenticated;
grant execute on function public.prune_system_events() to leakd_motor;
