-- Admins keep a permanent role while inheriting both member and treasurer
-- capabilities. Only member/treasurer assignments are exposed to the app;
-- assigning or removing admins remains an explicit SQL operation.
alter type public.user_role add value if not exists 'admin';

create or replace function private.is_treasurer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from public.users
    where id = (select auth.uid())
      and role::text in ('treasurer', 'admin')
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from public.users
    where id = (select auth.uid())
      and role::text = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

-- The existing member policy intentionally excludes finance managers. Add a
-- separate permissive policy so admins can also submit their own claims.
drop policy if exists "admins submit their own pending expenses" on public.expenses;
create policy "admins submit their own pending expenses"
on public.expenses for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and (select private.is_admin())
);

create or replace function public.set_user_role(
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

revoke all on function public.set_user_role(uuid, text)
  from public, anon, authenticated;
grant execute on function public.set_user_role(uuid, text)
  to authenticated;
