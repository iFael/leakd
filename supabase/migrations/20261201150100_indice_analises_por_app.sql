-- O índice começa por app e dono, para cobrir a ligação da análise com o app
-- (apagar um app apaga as análises dele sem varrer a tabela inteira).
drop index public.analyses_app_id_started_at_idx;
create index analyses_app_id_owner_id_started_at_idx
  on public.analyses (app_id, owner_id, started_at desc);
