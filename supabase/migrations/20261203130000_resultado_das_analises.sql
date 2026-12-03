-- Resultado das análises de verdade (Etapa 4, Fase 4). O motor escreve aqui o que cada
-- verificação concluiu. Nunca entra segredo nem dado pessoal: só o problema, a gravidade,
-- onde está e uma pista curta (ex.: "começa com sk_l…"), já filtrados pelo motor.

alter table public.analyses
  -- O que cada verificação concluiu: passou, problema, não se aplica ou não deu para saber.
  add column reports jsonb not null default '[]'::jsonb
    check (jsonb_typeof(reports) = 'array' and pg_column_size(reports) <= 65536),
  -- Por que o app não abriu (ex.: "access-blocked", "time-limit-reached").
  add column unreachable_reason text
    check (unreachable_reason ~ '^[a-z-]{1,40}$'),
  add constraint analyses_findings_size check (pg_column_size(findings) <= 262144),
  add constraint analyses_unreachable_has_reason
    check ((status = 'unreachable') = (unreachable_reason is not null)),
  -- Terminou (com resultado ou sem abrir) sempre tem hora de fim; rodando, nunca.
  add constraint analyses_finished_when_done
    check ((status = 'scanning') = (finished_at is null));

-- Uma análise por vez para cada app: evita que alguém dispare várias e pese no app.
create unique index analyses_one_scanning_per_app_idx
  on public.analyses (app_id) where status = 'scanning';

-- O motor cria a análise, acompanha e grava o resultado. Não lê dados de outras
-- análises além do necessário e não apaga nada.
grant select (id, app_id, owner_id, status, started_at) on public.analyses to leakd_motor;
grant insert (app_id, owner_id, status) on public.analyses to leakd_motor;
grant update (status, score, findings, reports, unreachable_reason, finished_at)
  on public.analyses to leakd_motor;

create policy "Motor acompanha as análises" on public.analyses
  for select to leakd_motor using (true);
-- Só começa análise de app com prova de dono, e sempre com o dono certo.
create policy "Motor começa análise de app provado" on public.analyses
  for insert to leakd_motor
  with check (
    status = 'scanning'
    and exists (
      select 1 from public.apps
      where apps.id = app_id
        and apps.owner_id = analyses.owner_id
        and apps.ownership_verified_at is not null
    )
  );
-- Só mexe em análise que ainda está rodando: resultado terminado não muda mais.
create policy "Motor grava o resultado" on public.analyses
  for update to leakd_motor
  using (status = 'scanning') with check (true);
