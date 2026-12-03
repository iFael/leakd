-- Testes da trava de acesso: cada pessoa só enxerga e muda o que é dela.
-- Cada teste que tenta burlar a trava precisa falhar. Qualquer erro aqui para o PR.

create schema tests;

create function tests.assert(condition boolean, description text) returns void
language plpgsql as $$
begin
  if condition is not true then
    raise exception 'FALHOU: %', description;
  end if;
  raise notice 'ok: %', description;
end;
$$;

-- Roda um comando como uma pessoa logada e confirma que o banco recusou.
create function tests.assert_denied(person uuid, command text, description text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(person::text, ''), true);
  execute format('set local role %I', case when person is null then 'anon' else 'authenticated' end);
  begin
    execute command;
  exception when insufficient_privilege or check_violation or foreign_key_violation then
    reset role;
    raise notice 'ok: %', description;
    return;
  end;
  reset role;
  raise exception 'FALHOU (deveria ter sido recusado): %', description;
end;
$$;

-- Conta quantas linhas a pessoa enxerga com o comando.
create function tests.count_as(person uuid, command text) returns bigint
language plpgsql as $$
declare
  total bigint;
begin
  perform set_config('request.jwt.claim.sub', coalesce(person::text, ''), true);
  execute format('set local role %I', case when person is null then 'anon' else 'authenticated' end);
  execute format('select count(*) from (%s) as visible', command) into total;
  reset role;
  return total;
end;
$$;

grant usage on schema tests to anon, authenticated;
grant execute on all functions in schema tests to anon, authenticated;

begin;

-- Duas pessoas: Ana e Bruno, cada um com um app e uma análise.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@exemplo.com', '{"full_name": "Ana Souza"}'),
  ('00000000-0000-0000-0000-00000000000b', 'bruno@exemplo.com', '{}');

insert into public.apps (id, owner_id, name, address) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'Loja da Ana', 'https://loja-da-ana.com.br'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'App do Bruno', 'https://bruno.app');

insert into public.analyses (app_id, owner_id, status, score, finished_at) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'completed', 96, now()),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'completed', 52, now());

-- A conta nasce sozinha, com o nome que veio do login.
select tests.assert(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Ana Souza',
  'a conta é criada junto com o login');

-- Cada um vê só o que é seu.
select tests.assert(tests.count_as('00000000-0000-0000-0000-00000000000a', 'select * from public.profiles') = 1,
  'Ana vê só a própria conta');
select tests.assert(tests.count_as('00000000-0000-0000-0000-00000000000a', 'select * from public.apps') = 1,
  'Ana vê só os próprios apps');
select tests.assert(tests.count_as('00000000-0000-0000-0000-00000000000a', 'select * from public.analyses') = 1,
  'Ana vê só as próprias análises');
select tests.assert(
  tests.count_as('00000000-0000-0000-0000-00000000000a',
    'select * from public.apps where owner_id = ''00000000-0000-0000-0000-00000000000b''') = 0,
  'Ana não acha os apps do Bruno nem procurando por eles');

-- Quem não entrou não vê nada.
select tests.assert_denied(null, 'select * from public.apps', 'quem não entrou não lê apps');
select tests.assert_denied(null, 'select * from public.profiles', 'quem não entrou não lê contas');
select tests.assert_denied(null, 'select * from public.analyses', 'quem não entrou não lê análises');

-- Ninguém escreve em nome de outra pessoa.
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.apps (owner_id, name, address) values (''00000000-0000-0000-0000-00000000000b'', ''Falso'', ''https://falso.com'')',
  'Ana não cadastra app no nome do Bruno');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.apps set owner_id = ''00000000-0000-0000-0000-00000000000b''',
  'Ana não passa o próprio app para o Bruno');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.profiles set id = ''00000000-0000-0000-0000-00000000000c''',
  'Ana não troca o dono da própria conta');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.analyses (app_id, owner_id, status) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000a'', ''scanning'')',
  'só o motor cria análises, nunca a pessoa');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.analyses set score = 100',
  'ninguém aumenta a própria nota');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'delete from public.profiles',
  'a conta só é apagada pelo fluxo de excluir conta');

-- Mexer no que é do outro não muda nada.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
set local role authenticated;
update public.apps set name = 'Invadido' where owner_id = '00000000-0000-0000-0000-00000000000b';
delete from public.apps where owner_id = '00000000-0000-0000-0000-00000000000b';
update public.profiles set display_name = 'Invadido' where id = '00000000-0000-0000-0000-00000000000b';
-- E o que é seu, a pessoa muda normalmente.
insert into public.apps (name, address) values ('Blog da Ana', 'https://blog-da-ana.com.br');
update public.profiles set has_seen_welcome = true;
reset role;

select tests.assert(
  (select count(*) from public.apps where owner_id = '00000000-0000-0000-0000-00000000000b' and name = 'App do Bruno') = 1,
  'o app do Bruno continua intacto');
select tests.assert(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000b') = '',
  'a conta do Bruno continua intacta');
select tests.assert(
  (select owner_id from public.apps where address = 'https://blog-da-ana.com.br') = '00000000-0000-0000-0000-00000000000a',
  'o app novo fica no nome de quem cadastrou');
select tests.assert(
  (select has_seen_welcome from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'a pessoa marca que já viu as boas-vindas');

-- Nem o motor consegue ligar a análise de uma pessoa ao app de outra.
do $$
begin
  insert into public.analyses (app_id, owner_id, status)
  values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'scanning');
  raise exception 'FALHOU (deveria ter sido recusado): análise do Bruno no app da Ana';
exception when foreign_key_violation then
  raise notice 'ok: a análise fica sempre presa ao app do mesmo dono';
end;
$$;

-- O papel da cópia de segurança lê tudo, mas não muda nada.
grant usage on schema tests to backup_reader;
set local role backup_reader;
select tests.assert((select count(*) from public.apps) = 3, 'a cópia enxerga os apps de todo mundo');
do $$
begin
  delete from public.apps;
  raise exception 'FALHOU (deveria ter sido recusado): a cópia não apaga nada';
exception when insufficient_privilege then
  raise notice 'ok: a cópia não apaga nada';
end;
$$;
reset role;

-- Prova de que o app é da pessoa: o código nasce sozinho e só o motor registra a prova.
select tests.assert(
  (select count(*) from public.apps where ownership_token ~ '^lkd-[0-9a-f]{32}$') = 3
  and (select count(distinct ownership_token) from public.apps) = 3,
  'cada app nasce com o próprio código de prova');
select tests.assert(
  (select count(*) from public.apps where ownership_verified_at is not null) = 0,
  'nenhum app nasce provado');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.apps set ownership_verified_at = now(), ownership_method = ''meta-tag''',
  'a pessoa não marca o próprio app como provado');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.apps set ownership_token = ''lkd-00000000000000000000000000000000''',
  'a pessoa não escolhe o próprio código');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.apps (name, address, ownership_verified_at) values (''Outro'', ''https://outro.com.br'', now())',
  'a pessoa não cadastra um app já provado');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.apps set address = ''https://site-de-outra-pessoa.com''',
  'a pessoa não troca o endereço de um app já cadastrado');

grant usage on schema tests to leakd_motor;
set local role leakd_motor;
select tests.assert((select count(*) from public.apps) = 3, 'o motor enxerga os apps de todo mundo');
update public.apps set ownership_method = 'dns-txt', ownership_verified_at = now()
  where id = '10000000-0000-0000-0000-00000000000a';
reset role;
select tests.assert(
  (select ownership_method from public.apps where id = '10000000-0000-0000-0000-00000000000a') = 'dns-txt',
  'o motor registra a prova que conferiu');
do $$
begin
  set local role leakd_motor;
  update public.apps set ownership_method = 'meta-tag'
    where id = '10000000-0000-0000-0000-00000000000b';
  raise exception 'FALHOU (deveria ter sido recusado): prova sem data';
exception when check_violation then
  reset role;
  raise notice 'ok: a prova sempre tem o jeito e a data juntos';
end;
$$;
do $$
declare
  command text;
begin
  foreach command in array array[
    'update public.apps set name = ''Invadido''',
    'update public.apps set address = ''https://outro.com''',
    'delete from public.apps',
    'insert into public.apps (owner_id, name, address) values (''00000000-0000-0000-0000-00000000000a'', ''X'', ''https://x.com'')',
    'select * from public.analyses',
    'select * from public.profiles'
  ] loop
    begin
      set local role leakd_motor;
      execute command;
      raise exception 'FALHOU (deveria ter sido recusado): motor fez %', command;
    exception when insufficient_privilege then
      reset role;
      raise notice 'ok: o motor não pode %', command;
    end;
  end loop;
end;
$$;

-- Resultado das análises: o motor só começa análise de app provado e só grava o que está rodando.
set local role leakd_motor;
insert into public.analyses (app_id, owner_id, status)
  values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'scanning');
update public.analyses
  set status = 'completed', score = 90, finished_at = now(),
      findings = '[{"checkId":"privacy","problemId":"no-privacy-policy"}]',
      reports = '[{"checkId":"privacy","status":"failed"}]'
  where app_id = '10000000-0000-0000-0000-00000000000a' and status = 'scanning';
reset role;
select tests.assert(
  (select count(*) from public.analyses
    where app_id = '10000000-0000-0000-0000-00000000000a' and score = 90 and finished_at is not null) = 1,
  'o motor começa e termina a análise de um app provado');
set local role leakd_motor;
update public.analyses set score = 10 where app_id = '10000000-0000-0000-0000-00000000000a';
reset role;
select tests.assert(
  (select count(*) from public.analyses where app_id = '10000000-0000-0000-0000-00000000000a' and score = 10) = 0,
  'o motor não muda uma análise que já terminou');
do $$
declare
  command text;
begin
  foreach command in array array[
    'insert into public.analyses (app_id, owner_id, status) values (''10000000-0000-0000-0000-00000000000b'', ''00000000-0000-0000-0000-00000000000b'', ''scanning'')',
    'insert into public.analyses (app_id, owner_id, status) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000b'', ''scanning'')',
    'insert into public.analyses (app_id, owner_id, status) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000a'', ''completed'')',
    'delete from public.analyses'
  ] loop
    begin
      set local role leakd_motor;
      execute command;
      raise exception 'FALHOU (deveria ter sido recusado): motor fez %', command;
    exception when insufficient_privilege or check_violation or foreign_key_violation then
      reset role;
      raise notice 'ok: o motor não pode %', command;
    end;
  end loop;
end;
$$;
set local role leakd_motor;
insert into public.analyses (app_id, owner_id, status)
  values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'scanning');
reset role;
do $$
begin
  set local role leakd_motor;
  insert into public.analyses (app_id, owner_id, status)
    values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'scanning');
  raise exception 'FALHOU (deveria ter sido recusado): duas análises do mesmo app ao mesmo tempo';
exception when unique_violation then
  reset role;
  raise notice 'ok: uma análise por vez para cada app';
end;
$$;
do $$
begin
  set local role leakd_motor;
  update public.analyses set status = 'unreachable', finished_at = now()
    where app_id = '10000000-0000-0000-0000-00000000000a' and status = 'scanning';
  raise exception 'FALHOU (deveria ter sido recusado): app que não abriu sem motivo';
exception when check_violation then
  reset role;
  raise notice 'ok: app que não abriu sempre tem o motivo';
end;
$$;
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.analyses set reports = ''[]''',
  'a pessoa não mexe no resultado da própria análise');

-- Vigilância: a pessoa escolhe os avisos, o vigia lê só o necessário e há limite de análises.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
set local role authenticated;
update public.profiles set alert_new_problem_email = false, alert_weekly_summary = true;
reset role;
select tests.assert(
  (select not alert_new_problem_email and alert_weekly_summary from public.profiles
    where id = '00000000-0000-0000-0000-00000000000a'),
  'a pessoa escolhe os próprios avisos');
select tests.assert(
  (select alert_new_problem_email from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'mudar os avisos não toca na conta do outro');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.profiles set weekly_summary_sent_on = current_date',
  'a pessoa não marca o resumo como enviado');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'select public.monitored_owner_email(''00000000-0000-0000-0000-00000000000b'')',
  'a pessoa não descobre o e-mail de outra');
select tests.assert(
  (select public.monitored_owner_email('00000000-0000-0000-0000-00000000000a')) is null,
  'sem app vigiado, o vigia não recebe e-mail nenhum');
update public.apps set is_monitored = true where id = '10000000-0000-0000-0000-00000000000a';
set local role leakd_motor;
select tests.assert(
  (select public.monitored_owner_email('00000000-0000-0000-0000-00000000000a')) = 'ana@exemplo.com',
  'o vigia recebe o e-mail do dono de um app provado e vigiado');
select tests.assert(
  (select public.monitored_owner_email('00000000-0000-0000-0000-00000000000b')) is null,
  'o vigia não recebe o e-mail de quem não tem app vigiado');
update public.profiles set weekly_summary_sent_on = current_date
  where id = '00000000-0000-0000-0000-00000000000a';
reset role;
do $$
begin
  set local role leakd_motor;
  perform email from auth.users;
  raise exception 'FALHOU (deveria ter sido recusado): o vigia leu a tabela de logins';
exception when insufficient_privilege then
  reset role;
  raise notice 'ok: o vigia não lê a tabela de logins';
end;
$$;
do $$
begin
  set local role leakd_motor;
  update public.profiles set display_name = 'x';
  raise exception 'FALHOU (deveria ter sido recusado): o vigia mudou o nome da pessoa';
exception when insufficient_privilege then
  reset role;
  raise notice 'ok: o vigia não muda a conta da pessoa';
end;
$$;
update public.analyses set status = 'unreachable', unreachable_reason = 'unreachable', finished_at = now()
  where status = 'scanning';
insert into public.analyses (app_id, owner_id, status, unreachable_reason, finished_at)
  select '10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a',
         'unreachable', 'unreachable', now()
  from generate_series(1, 6 - (select count(*) from public.analyses
    where app_id = '10000000-0000-0000-0000-00000000000a' and started_at > now() - interval '1 hour')::int);
do $$
begin
  set local role leakd_motor;
  insert into public.analyses (app_id, owner_id, status, requested_by)
    values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'scanning', 'person');
  raise exception 'FALHOU (deveria ter sido recusado): a sétima análise do app na mesma hora';
exception when sqlstate 'LK429' then
  reset role;
  raise notice 'ok: no máximo 6 análises por app a cada hora';
end;
$$;

-- Registros do sistema: só o servidor registra, ninguém de fora lê, e somem depois de 30 dias.
set local role leakd_motor;
insert into public.system_events (source, level, event, outcome, duration_ms, details)
  values ('web', 'info', 'analysis.finished', 'completed', 1200, '{"analysisId": "x"}');
reset role;
insert into public.system_events (occurred_at, source, level, event)
  values (now() - interval '31 days', 'monitor', 'info', 'monitor.run');
select tests.assert(
  (select count(*) from public.system_events) = 2,
  'o servidor registra um evento');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'select * from public.system_events',
  'a pessoa não enxerga os registros do sistema');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.system_events (source, level, event) values (''web'', ''error'', ''fake'')',
  'a pessoa não escreve registros do sistema');
select tests.assert_denied(null, 'select public.prune_system_events()',
  'quem não entrou não apaga registros');
do $$
declare
  command text;
begin
  foreach command in array array[
    'update public.system_events set level = ''info''',
    'delete from public.system_events',
    'select details from public.system_events',
    'insert into public.system_events (source, level, event) values (''web'', ''info'', ''Endereço https://x'')'
  ] loop
    begin
      set local role leakd_motor;
      execute command;
      raise exception 'FALHOU (deveria ter sido recusado): motor fez %', command;
    exception when insufficient_privilege or check_violation then
      reset role;
      raise notice 'ok: o motor não pode %', command;
    end;
  end loop;
end;
$$;
set local role leakd_motor;
select tests.assert(public.prune_system_events() = 1, 'a limpeza apaga só o que tem mais de 30 dias');
reset role;
select tests.assert(
  (select count(*) from public.system_events) = 1,
  'o registro recente continua guardado');

-- Contas ligadas: só o servidor liga, e a pessoa vê as próprias, nunca o acesso guardado.
set local role leakd_motor;
insert into public.platform_connections (id, owner_id, platform, external_account_id, account_label, sealed_access) values
  ('20000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'github', '101', 'ana-souza', null),
  ('20000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-00000000000a', 'supabase', 'org-ana', 'Ana', 'v1:QUJDRA=='),
  ('20000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'github', '202', 'bruno', null);
insert into public.app_sources (app_id, owner_id, kind, connection_id, external_project_id, project_label) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'code',
   '20000000-0000-0000-0000-00000000000a', '9001', 'ana-souza/loja');
reset role;
select tests.assert(
  tests.count_as('00000000-0000-0000-0000-00000000000a', 'select id, platform, account_label from public.platform_connections') = 2,
  'Ana vê só as próprias contas ligadas');
select tests.assert(
  tests.count_as('00000000-0000-0000-0000-00000000000b', 'select id from public.platform_connections') = 1,
  'Bruno vê só a própria conta ligada');
select tests.assert(
  tests.count_as('00000000-0000-0000-0000-00000000000a', 'select * from public.app_sources') = 1
  and tests.count_as('00000000-0000-0000-0000-00000000000b', 'select * from public.app_sources') = 0,
  'cada um vê só de onde os próprios apps são lidos');
select tests.assert_denied(null, 'select id from public.platform_connections',
  'quem não entrou não vê contas ligadas');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'select sealed_access from public.platform_connections',
  'a pessoa não lê o acesso guardado, nem o próprio');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.platform_connections (owner_id, platform, external_account_id, account_label) values (''00000000-0000-0000-0000-00000000000a'', ''github'', ''202'', ''bruno'')',
  'a pessoa não liga uma conta sozinha, sem a plataforma confirmar');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'update public.platform_connections set external_account_id = ''202''',
  'a pessoa não troca a conta ligada por outra');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'delete from public.platform_connections',
  'desligar passa pelo servidor, que também tira o acesso na plataforma');
select tests.assert_denied('00000000-0000-0000-0000-00000000000a',
  'insert into public.app_sources (app_id, owner_id, kind, connection_id, external_project_id, project_label) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000a'', ''database'', ''20000000-0000-0000-0000-0000000000a2'', ''x'', ''x'')',
  'a pessoa não liga o app a um projeto sozinha');

set local role leakd_motor;
do $$
declare
  attempt record;
begin
  for attempt in select * from (values
    ('o app da Ana numa conta do Bruno',
     'insert into public.app_sources (app_id, owner_id, kind, connection_id, external_project_id, project_label) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000a'', ''hosting'', ''20000000-0000-0000-0000-00000000000b'', ''1'', ''x'')'),
    ('o GitHub como leitura do banco',
     'insert into public.app_sources (app_id, owner_id, kind, connection_id, external_project_id, project_label) values (''10000000-0000-0000-0000-00000000000a'', ''00000000-0000-0000-0000-00000000000a'', ''database'', ''20000000-0000-0000-0000-00000000000a'', ''1'', ''x'')'),
    ('um acesso guardado sem criptografia',
     'update public.platform_connections set sealed_access = ''token-aberto'' where id = ''20000000-0000-0000-0000-0000000000a2''')
  ) as attempts (description, command) loop
    begin
      execute attempt.command;
      raise exception 'FALHOU (deveria ter sido recusado): motor gravou %', attempt.description;
    exception when check_violation or foreign_key_violation then
      raise notice 'ok: o banco recusa %', attempt.description;
    end;
  end loop;
end;
$$;
update public.apps set ownership_method = 'hosting', ownership_verified_at = now()
  where id = '10000000-0000-0000-0000-00000000000a';
update public.apps set ownership_method = null, ownership_verified_at = null
  where id = '10000000-0000-0000-0000-00000000000a';
delete from public.platform_connections where id = '20000000-0000-0000-0000-00000000000a';
reset role;
select tests.assert(
  (select count(*) from public.app_sources where app_id = '10000000-0000-0000-0000-00000000000a') = 0,
  'desligar a conta desliga os apps lidos por ela');
select tests.assert(
  (select count(*) from public.platform_connections where owner_id = '00000000-0000-0000-0000-00000000000a') = 1,
  'desligar uma conta não mexe nas outras');

-- Excluir a própria conta: só funciona para quem entrou, e só apaga a própria conta.
select tests.assert_denied(null, 'select public.delete_own_account()',
  'quem não entrou não exclui conta nenhuma');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
set local role authenticated;
select public.delete_own_account();
reset role;
select tests.assert(
  (select count(*) from auth.users where id = '00000000-0000-0000-0000-00000000000b') = 0
  and (select count(*) from public.apps where owner_id = '00000000-0000-0000-0000-00000000000b') = 0
  and (select count(*) from public.analyses where owner_id = '00000000-0000-0000-0000-00000000000b') = 0
  and (select count(*) from public.profiles where id = '00000000-0000-0000-0000-00000000000b') = 0
  and (select count(*) from public.platform_connections where owner_id = '00000000-0000-0000-0000-00000000000b') = 0,
  'Bruno exclui a própria conta, com apps, análises e contas ligadas');
select tests.assert(
  (select count(*) from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 1
  and (select count(*) from public.apps where owner_id = '00000000-0000-0000-0000-00000000000a') = 2,
  'excluir a conta do Bruno não toca na conta da Ana');

-- Apagar o login apaga tudo da pessoa (LGPD).
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select tests.assert(
  (select count(*) from public.apps where owner_id = '00000000-0000-0000-0000-00000000000a') = 0
  and (select count(*) from public.analyses where owner_id = '00000000-0000-0000-0000-00000000000a') = 0
  and (select count(*) from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 0,
  'excluir o login apaga conta, apps e análises');

rollback;
