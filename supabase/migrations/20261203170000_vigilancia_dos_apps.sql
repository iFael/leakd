-- Vigilância dos apps (Etapa 4, Fase 5). Toda semana o vigia analisa de novo os apps
-- com a vigilância ligada e avisa o dono por e-mail quando aparece um problema novo.

-- Os avisos que a pessoa escolhe nas configurações. O e-mail de problema novo já nasce
-- ligado: é o motivo de ligar a vigilância. O resumo semanal só vai para quem pedir.
alter table public.profiles
  add column alert_new_problem_email boolean not null default true,
  add column alert_weekly_summary boolean not null default false,
  -- Último resumo semanal enviado. Evita mandar dois na mesma semana se o vigia rodar de novo.
  add column weekly_summary_sent_on date;

grant update (alert_new_problem_email, alert_weekly_summary) on public.profiles to authenticated;

-- Quem pediu a análise: a pessoa, pelo botão, ou o vigia, na rodada semanal.
alter table public.analyses
  add column requested_by text not null default 'person'
    check (requested_by in ('person', 'monitor'));

-- Limite de análises: no máximo 6 por app a cada hora. Protege o app da pessoa e o
-- servidor do Leakd de quem apertar o botão sem parar. Vale para qualquer papel.
create function public.limit_analyses_per_hour() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.analyses
    where app_id = new.app_id and started_at > now() - interval '1 hour'
  ) >= 6 then
    raise exception 'Limite de análises por hora atingido para este app.'
      using errcode = 'LK429';
  end if;
  return new;
end;
$$;

create trigger analyses_limit_per_hour
  before insert on public.analyses
  for each row execute function public.limit_analyses_per_hour();

revoke all on function public.limit_analyses_per_hour() from public, anon, authenticated;

-- O que o vigia precisa ler e gravar, e nada além disso.
grant select (name, is_monitored) on public.apps to leakd_motor;
grant select (score, findings, unreachable_reason, finished_at, requested_by)
  on public.analyses to leakd_motor;
grant insert (requested_by) on public.analyses to leakd_motor;
grant select (id, display_name, alert_new_problem_email, alert_weekly_summary, weekly_summary_sent_on)
  on public.profiles to leakd_motor;
grant update (weekly_summary_sent_on) on public.profiles to leakd_motor;

create policy "Motor lê os avisos escolhidos" on public.profiles
  for select to leakd_motor using (true);
create policy "Motor marca o resumo enviado" on public.profiles
  for update to leakd_motor using (true) with check (true);

-- O e-mail do dono de um app vigiado, para o aviso. O vigia não enxerga a tabela de
-- logins: só recebe o e-mail de quem tem um app provado com a vigilância ligada.
create function public.monitored_owner_email(owner uuid) returns text
language sql
stable
security definer
set search_path = ''
as $$
  select users.email::text
  from auth.users
  where users.id = owner
    and exists (
      select 1 from public.apps
      where apps.owner_id = owner
        and apps.is_monitored
        and apps.ownership_verified_at is not null
    );
$$;

revoke all on function public.monitored_owner_email(uuid) from public, anon, authenticated;
grant execute on function public.monitored_owner_email(uuid) to leakd_motor;
