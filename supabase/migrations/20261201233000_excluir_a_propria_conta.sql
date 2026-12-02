-- Excluir a própria conta (LGPD). Apaga o login de quem chamou; a conta, os apps e as
-- análises vão junto pela ligação com o login. Só vale para a própria pessoa: o login
-- vem do token, nunca de um parâmetro. Roda com permissão do dono do banco porque a
-- pessoa não pode mexer na tabela de logins, e com caminho de busca vazio para não ser
-- enganada por objetos com o mesmo nome.
create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  person uuid := (select auth.uid());
begin
  if person is null then
    raise exception 'Ninguém entrou na conta.' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.users where id = person;
end;
$$;

revoke all on function public.delete_own_account() from public, anon, authenticated;
grant execute on function public.delete_own_account() to authenticated;
