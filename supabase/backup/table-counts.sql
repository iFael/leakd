-- Quantas linhas tem cada tabela das contas e dos dados das pessoas.
-- Serve para conferir que a cópia restaurada tem exatamente o que o banco tinha.
select
  format('%I.%I', schemaname, tablename) as table_name,
  (xpath(
    '/row/total/text()',
    query_to_xml(format('select count(*) as total from %I.%I', schemaname, tablename), false, true, '')
  ))[1]::text as total
from pg_catalog.pg_tables
where schemaname in ('public', 'private', 'auth')
order by 1;
