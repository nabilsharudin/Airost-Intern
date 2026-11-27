# ClubLedger

A responsive budget and expense tracker for campus societies, built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## 1. Create the Supabase backend

1. Create a free Supabase project.
2. Authenticate and link the Supabase CLI, then deploy [`supabase/migrations/20261105153555_initial_club_budget_schema.sql`](supabase/migrations/20261105153555_initial_club_budget_schema.sql) with `npx supabase db push --remote`.
3. Promote the first treasurer after they sign up:

   ```sql
   update public.users set role = 'treasurer' where email = 'treasurer@example.edu';
   ```

The script creates the database types, tables, indexes, Auth user trigger, private receipt bucket, row-level security policies, and the trigger that keeps `projects.current_spent` synchronized with approved expenses.

## 2. Configure and run the app

```bash
copy .env.example .env.local
npm install
npm run dev
```

Fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from **Supabase → Project Settings → API**. Never put a secret or service-role key in a browser environment variable.

### Preview without Supabase

You can skip `.env.local` and run `npm run dev` immediately. The dashboard automatically opens in demo mode with sample data, a member/treasurer switcher, and browser-local simulated submissions and approvals. Add the Supabase variables later to activate real authentication, persistence, realtime updates, and receipt storage.

Open [http://localhost:3000](http://localhost:3000). Sign up, confirm the email if email confirmation is enabled, and sign in. New accounts are always created as members; role promotion is deliberately server-controlled.

## Application structure

```text
app/
  (auth)/login, signup       Authentication screens
  dashboard/                Role-aware dashboard route
components/
  auth/                      Login and signup forms
  dashboard/                 Member and treasurer workspaces
  ui/                        Reusable shadcn-style primitives
lib/supabase/                Browser, server, and middleware clients
supabase/migrations/         Versioned PostgreSQL + RLS changes
```

Receipt objects remain private. The UI stores only the object path in `expenses.receipt_url` and produces short-lived signed URLs for authorized viewers.


## Member Experience Evidence
The following screenshots document the sign-in and registration, first-login onboarding, the Member dashboard, and profile management. The visual evidence for the latest Member-facing update.
### Figure 1. Member sign-in page
![Member sign-in page](MemberOnboarding/figure-1-sign-in.png)
### Figure 2. New member account registration page
![New member account registration page](MemberOnboarding/figure-2-registration.png)
### Figure 3. Member credentials entered before sign-in
![Member credentials entered before sign-in](MemberOnboarding/figure-3-credentials.png)
### Figure 4. First-login onboarding, step 1 of 3
![First-login onboarding, step 1 of 3](MemberOnboarding/figure-4-onboarding-step-1.png)
### Figure 5. First-login onboarding, profile-name step
![First-login onboarding, profile-name step](MemberOnboarding/figure-5-onboarding-step-2.png)
### Figure 6. Member dashboard showing the empty project and expense states
![Member dashboard showing the empty project and expense states](MemberOnboarding/figure-6-member-dashboard.png)
### Figure 7. Member profile page showing editable name and managed workspace role
![Member profile page showing editable name and managed workspace role](MemberOnboarding/figure-7-profile.png)
