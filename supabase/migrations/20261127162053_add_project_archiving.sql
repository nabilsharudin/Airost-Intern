-- Archive projects instead of deleting them so expense history remains intact.
alter table public.projects
  add column archived_at timestamptz,
  add column archived_by uuid references public.users(id) on delete set null;

create index projects_active_created_at_idx
  on public.projects (created_at desc)
  where archived_at is null;

-- Keep the audit identity database-controlled. Clients may only update
-- archived_at; this trigger records the authenticated finance manager.
create or replace function private.set_project_archive_audit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.archived_at is null and new.archived_at is not null then
    new.archived_by := (select auth.uid());
  elsif old.archived_at is not null and new.archived_at is null then
    new.archived_by := null;
  else
    new.archived_by := old.archived_by;
  end if;

  return new;
end;
$$;

revoke all on function private.set_project_archive_audit()
  from public, anon, authenticated;

create trigger set_project_archive_audit
before update of archived_at, archived_by on public.projects
for each row execute function private.set_project_archive_audit();

grant update (archived_at) on public.projects to authenticated;

-- Members and admins can only submit claims against an active project.
drop policy if exists "members and admins submit their own pending expenses"
  on public.expenses;

create policy "members and admins submit their own pending expenses"
on public.expenses for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and (
    not (select private.is_treasurer())
    or (select private.is_admin())
  )
  and exists (
    select 1
    from public.projects
    where id = project_id
      and archived_at is null
  )
);
