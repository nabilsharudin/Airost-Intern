-- Keep one INSERT policy so Postgres evaluates a single authorization path.
-- Members may submit; treasurers may not; admins retain member capability.
drop policy if exists "members submit their own pending expenses" on public.expenses;
drop policy if exists "admins submit their own pending expenses" on public.expenses;

create policy "members and admins submit their own pending expenses"
on public.expenses for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and (
    not (select private.is_treasurer())
    or (select private.is_admin())
  )
);
