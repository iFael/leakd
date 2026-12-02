-- Papel usado só pela cópia de segurança diária. Lê tudo (inclusive passando pela trava
-- de acesso, para a cópia sair completa) e não consegue mudar nada. Nasce sem senha: o
-- dono do projeto define a senha direto no painel do Supabase, e ela nunca entra no repo.
create role backup_reader with login bypassrls connection limit 2;
grant pg_read_all_data to backup_reader;
alter role backup_reader set default_transaction_read_only = on;
