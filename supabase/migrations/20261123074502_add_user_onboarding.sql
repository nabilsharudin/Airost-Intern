-- Add a minimal, user-owned onboarding profile without exposing role changes.
alter table public.users
  add column if not exists full_name text,
  add column if not exists onboarding_completed_at timestamptz;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'users_full_name_length'
      and conrelid = 'public.users'::regclass
  ) then
    alter table public.users
      add constraint users_full_name_length
      check (
        full_name is null
        or char_length(trim(full_name)) between 2 and 80
      );
  end if;
end
$$;

drop policy if exists "users update own onboarding profile" on public.users;
create policy "users update own onboarding profile"
on public.users for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Column-level privileges prevent users from changing email or role.
grant update (full_name, onboarding_completed_at)
  on public.users to authenticated;
