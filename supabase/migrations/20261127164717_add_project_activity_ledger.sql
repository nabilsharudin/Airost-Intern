-- Append-only project activity gives finance managers a durable audit trail.
create table public.project_activity (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  actor_id uuid references public.users(id) on delete set null,
  action text not null check (action in (
    'project_created',
    'project_updated',
    'project_archived',
    'project_restored',
    'expense_submitted',
    'expense_approved',
    'expense_rejected'
  )),
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index project_activity_project_created_idx
  on public.project_activity (project_id, created_at desc);

create index project_activity_actor_id_idx
  on public.project_activity (actor_id)
  where actor_id is not null;

alter table public.project_activity enable row level security;

create policy "finance managers read project activity"
on public.project_activity for select to authenticated
using ((select private.is_treasurer()));

revoke all on public.project_activity from anon, authenticated;
grant select on public.project_activity to authenticated;

create or replace function private.log_project_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.project_activity (project_id, actor_id, action, details, created_at)
    values (
      new.id,
      (select auth.uid()),
      'project_created',
      jsonb_build_object('name', new.name, 'allocated_budget', new.allocated_budget),
      new.created_at
    );
    return new;
  end if;

  if old.name is distinct from new.name
     or old.allocated_budget is distinct from new.allocated_budget then
    insert into public.project_activity (project_id, actor_id, action, details)
    values (
      new.id,
      (select auth.uid()),
      'project_updated',
      jsonb_build_object(
        'old_name', old.name,
        'new_name', new.name,
        'old_budget', old.allocated_budget,
        'new_budget', new.allocated_budget
      )
    );
  end if;

  if old.archived_at is null and new.archived_at is not null then
    insert into public.project_activity (project_id, actor_id, action, details)
    values (new.id, (select auth.uid()), 'project_archived', '{}'::jsonb);
  elsif old.archived_at is not null and new.archived_at is null then
    insert into public.project_activity (project_id, actor_id, action, details)
    values (new.id, (select auth.uid()), 'project_restored', '{}'::jsonb);
  end if;

  return new;
end;
$$;

create or replace function private.log_expense_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.project_activity (project_id, actor_id, action, details, created_at)
    values (
      new.project_id,
      new.user_id,
      'expense_submitted',
      jsonb_build_object(
        'expense_id', new.id,
        'description', new.description,
        'amount', new.amount
      ),
      new.submitted_at
    );
  elsif old.status is distinct from new.status
        and new.status in ('approved', 'rejected') then
    insert into public.project_activity (project_id, actor_id, action, details)
    values (
      new.project_id,
      (select auth.uid()),
      case
        when new.status = 'approved' then 'expense_approved'
        else 'expense_rejected'
      end,
      jsonb_build_object(
        'expense_id', new.id,
        'description', new.description,
        'amount', new.amount,
        'submitted_by', new.user_id
      )
    );
  end if;

  return new;
end;
$$;

revoke all on function private.log_project_activity()
  from public, anon, authenticated;
revoke all on function private.log_expense_activity()
  from public, anon, authenticated;

create trigger projects_log_activity
after insert or update of name, allocated_budget, archived_at
on public.projects
for each row execute function private.log_project_activity();

create trigger expenses_log_activity
after insert or update of status
on public.expenses
for each row execute function private.log_expense_activity();

-- Seed the ledger for records that predate the activity triggers.
insert into public.project_activity (
  project_id,
  actor_id,
  action,
  details,
  created_at
)
select
  project.id,
  null,
  'project_created',
  jsonb_build_object(
    'name', project.name,
    'allocated_budget', project.allocated_budget,
    'historical', true
  ),
  project.created_at
from public.projects as project;

insert into public.project_activity (
  project_id,
  actor_id,
  action,
  details,
  created_at
)
select
  expense.project_id,
  expense.user_id,
  'expense_submitted',
  jsonb_build_object(
    'expense_id', expense.id,
    'description', expense.description,
    'amount', expense.amount,
    'historical', true
  ),
  expense.submitted_at
from public.expenses as expense;
