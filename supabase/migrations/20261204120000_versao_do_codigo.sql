-- A versão do código que o Leakd já conferiu em cada app (no GitHub, a última mudança da
-- branch principal). De hora em hora, o vigia compara com a versão atual e, se o código
-- mudou, analisa o app de novo. Só o motor (leakd_motor) escreve aqui.
alter table public.app_sources
  add column checked_version text
    check (checked_version is null or char_length(checked_version) between 1 and 200);
