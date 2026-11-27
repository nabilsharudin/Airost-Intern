import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MemberDashboard } from "@/components/dashboard/member-dashboard";
import { TreasurerDashboard } from "@/components/dashboard/treasurer-dashboard";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { RealtimeRefresh } from "@/components/dashboard/realtime-refresh";
import { createClient } from "@/lib/supabase/server";
import type { Expense, Profile, Project } from "@/lib/types";
import { hasSupabaseConfig } from "@/lib/config";
import { DemoDashboard } from "@/components/dashboard/demo-dashboard";

export default async function DashboardPage() {
  if (!hasSupabaseConfig()) return <DemoDashboard />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profileData, error: profileError } = await supabase.from("users").select("id,email,role,full_name,onboarding_completed_at").eq("id", user.id).single();
  if (profileError) throw new Error(`Could not load your profile: ${profileError.message}`);
  const profile = profileData as Profile;
  if (!profile.onboarding_completed_at) redirect("/onboarding");
  const { data: projectData, error: projectError } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  if (projectError) throw new Error(`Could not load projects: ${projectError.message}`);
  const projects = (projectData ?? []) as Project[];
  let content: React.ReactNode;
  if (profile.role === "treasurer" || profile.role === "admin") {
    const { data, error } = await supabase.from("expenses").select("*, projects(name), users(email,full_name)").order("submitted_at", { ascending: false });
    if (error) throw new Error(`Could not load claims: ${error.message}`);
    const expenses = (data ?? []) as unknown as Expense[];
    const pendingExpenses = expenses.filter(expense => expense.status === "pending").sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime());
    const withReceipts = await Promise.all(pendingExpenses.map(async expense => {
      if (!expense.receipt_url) return { ...expense, signedReceiptUrl: null };
      const { data: signed } = await supabase.storage.from("receipts").createSignedUrl(expense.receipt_url, 3600);
      return { ...expense, signedReceiptUrl: signed?.signedUrl ?? null };
    }));
    if (profile.role === "admin") {
      const [{ data: ownExpenseData, error: ownExpenseError }, { data: userData, error: userError }] = await Promise.all([
        supabase.from("expenses").select("*, projects(name)").eq("user_id", user.id).order("submitted_at", { ascending: false }).limit(8),
        supabase.from("users").select("id,email,role,full_name,onboarding_completed_at").order("email", { ascending: true }),
      ]);
      if (ownExpenseError) throw new Error(`Could not load your expenses: ${ownExpenseError.message}`);
      if (userError) throw new Error(`Could not load users: ${userError.message}`);
      content = <AdminDashboard profile={profile} projects={projects} memberExpenses={(ownExpenseData ?? []) as unknown as Expense[]} pendingExpenses={withReceipts} expenses={expenses} users={(userData ?? []) as Profile[]} />;
    } else {
      content = <TreasurerDashboard projects={projects} pendingExpenses={withReceipts} expenses={expenses} />;
    }
  } else {
    const { data, error } = await supabase.from("expenses").select("*, projects(name)").eq("user_id", user.id).order("submitted_at", { ascending: false }).limit(8);
    if (error) throw new Error(`Could not load your expenses: ${error.message}`);
    content = <MemberDashboard profile={profile} projects={projects} expenses={(data ?? []) as unknown as Expense[]} />;
  }
  return <main className="min-h-screen grid-texture"><RealtimeRefresh /><DashboardHeader profile={profile} />{content}</main>;
}
