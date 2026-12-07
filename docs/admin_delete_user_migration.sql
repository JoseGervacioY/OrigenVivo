-- Deletes an Auth account and its cascading public profile from an existing Supabase project.
create or replace function public.delete_user_by_admin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_role text;
  admin_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Se requiere una cuenta de administrador para eliminar usuarios';
  end if;

  if p_user_id is null then
    raise exception 'Se debe especificar la cuenta que se desea eliminar';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'No puedes eliminar la cuenta con la que tienes activa la sesión';
  end if;

  perform pg_advisory_xact_lock(hashtext('public.delete_user_by_admin')::bigint);

  select role into target_role
  from public.profiles
  where id = p_user_id;

  if target_role is null then
    raise exception 'No se encontró el perfil de la cuenta que se desea eliminar';
  end if;

  if target_role = 'admin' then
    select count(*) into admin_count
    from public.profiles
    where role = 'admin';

    if admin_count <= 1 then
      raise exception 'No se puede eliminar al último administrador';
    end if;
  end if;

  delete from auth.users where id = p_user_id;
  if not found then
    raise exception 'No se encontró la cuenta de autenticación que se desea eliminar';
  end if;
end;
$$;

revoke all on function public.delete_user_by_admin(uuid) from public;
grant execute on function public.delete_user_by_admin(uuid) to authenticated;

notify pgrst, 'reload schema';
