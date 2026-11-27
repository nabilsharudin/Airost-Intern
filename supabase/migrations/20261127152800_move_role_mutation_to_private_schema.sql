-- Keep privileged writes outside the exposed API schema. The public RPC is an
-- invoker wrapper; the private function performs the admin check and update.
create or replace function private.set_user_role_internal(
  target_user_id uuid,
  new_role text
)
returns public.user_role
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_role public.user_role;
begin
  if not (select private.is_admin()) then
    raise exception 'Only admins can change user roles'
      using errcode = '42501';
  end if;

  if new_role is null or new_role not in ('member', 'treasurer') then
    raise exception 'Role must be member or treasurer'
      using errcode = '22023';
  end if;

  update public.users as app_user
  set role = new_role::public.user_role
  where app_user.id = target_user_id
    and app_user.role::text <> 'admin'
  returning app_user.role into updated_role;

  if updated_role is null then
    raise exception 'User not found or admin roles are SQL-only'
      using errcode = 'P0002';
  end if;

  return updated_role;
end;
$$;

revoke all on function private.set_user_role_internal(uuid, text)
  from public, anon, authenticated;
grant execute on function private.set_user_role_internal(uuid, text)
  to authenticated;

create or replace function public.set_user_role(
  target_user_id uuid,
  new_role text
)
returns public.user_role
language sql
security invoker
set search_path = ''
as $$
  select private.set_user_role_internal(target_user_id, new_role);
$$;

revoke all on function public.set_user_role(uuid, text)
  from public, anon, authenticated;
grant execute on function public.set_user_role(uuid, text)
  to authenticated;
