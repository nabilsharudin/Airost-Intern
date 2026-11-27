import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Archive, CircleDollarSign, Clock3, ReceiptText, TrendingUp } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ExpenseLedger } from "@/components/dashboard/expense-ledger";
import { ProjectActivityList } from "@/components/dashboard/project-activity-list";
import { ProjectArchiveControl } from "@/components/dashboard/project-archive-control";
import { ProjectEditControl } from "@/components/dashboard/project-edit-control";
import { RealtimeRefresh } from "@/components/dashboard/realtime-refresh";
import { hasSupabaseConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { Expense, Profile, Project, ProjectActivity } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  if (!hasSupabaseConfig()) redirect("/dashboard");
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profileData, error: profileError } = await supabase.from("users").select("id,email,role,full_name,onboarding_completed_at").eq("id", user.id).single();
  if (profileError) throw new Error(`Could not load your profile: ${profileError.message}`);
  const profile = profileData as Profile;
  if (!profile.onboarding_completed_at) redirect("/onboarding");
  const canManage = profile.role === "treasurer" || profile.role === "admin";

  const [projectResult, expenseResult, activityResult] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("expenses").select("*, users(email,full_name)").eq("project_id", id).order("submitted_at", { ascending: false }),
    canManage
      ? supabase.from("project_activity").select("*, actor:users!project_activity_actor_id_fkey(email,full_name)").eq("project_id", id).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (projectResult.error) throw new Error(`Could not load this project: ${projectResult.error.message}`);
  if (!projectResult.data) notFound();
  if (expenseResult.error) throw new Error(`Could not load project expenses: ${expenseResult.error.message}`);
  if (activityResult.error) throw new Error(`Could not load project activity: ${activityResult.error.message}`);

  const project = projectResult.data as Project;
  const expenses = (expenseResult.data ?? []) as unknown as Expense[];
  const expensesWithReceipts = await Promise.all(expenses.map(async expense => {
    if (!expense.receipt_url) return { ...expense, signedReceiptUrl: null };
    const { data: signed, error } = await supabase.storage.from("receipts").createSignedUrl(expense.receipt_url, 3600);
    return { ...expense, signedReceiptUrl: error ? null : signed?.signedUrl ?? null };
  }));
  const activities = (activityResult.data ?? []) as unknown as ProjectActivity[];

  const allocated = Number(project.allocated_budget);
  const spent = Number(project.current_spent);
  const remaining = allocated - spent;
  const burn = allocated ? Math.round((spent / allocated) * 100) : 0;
  const approved = expenses.filter(expense => expense.status === "approved").length;
  const pending = expenses.filter(expense => expense.status === "pending").length;

  return <main className="min-h-screen grid-texture">
    <RealtimeRefresh />
    <DashboardHeader profile={profile} />
    <div className="mx-auto max-w-[1440px] px-4 py-7 md:px-7">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-emerald-800"><ArrowLeft size={15} />Back to dashboard</Link>
      <section className="mt-4 overflow-hidden rounded-3xl bg-[#113a29] text-white shadow-sm">
        <div className="grid gap-7 px-5 py-6 md:px-7 md:py-7 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${project.archived_at ? "bg-white/10 text-emerald-50/70" : "bg-emerald-300/15 text-emerald-100"}`}>{project.archived_at ? "Archived" : "Active"}</span><span className="text-xs text-emerald-50/55">Created {formatDate(project.created_at)}</span></div><h1 className="mt-3 break-words text-3xl font-black tracking-tight md:text-4xl">{project.name}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/65">{canManage ? "Review every claim, receipt and budget decision from one ledger." : "Track the project budget and your submitted expenses."}</p></div>
          {canManage && <div className="flex flex-wrap gap-2"><ProjectEditControl project={project} /><ProjectArchiveControl project={project} prominent /></div>}
        </div>
        <div className="grid border-t border-white/10 sm:grid-cols-3"><div className="border-b border-white/10 px-5 py-4 sm:border-r sm:border-b-0 md:px-7"><p className="text-xs text-emerald-50/55">Allocated</p><p className="mt-1 text-xl font-black">{formatCurrency(allocated)}</p></div><div className="border-b border-white/10 px-5 py-4 sm:border-r sm:border-b-0 md:px-7"><p className="text-xs text-emerald-50/55">Approved spend</p><p className="mt-1 text-xl font-black">{formatCurrency(spent)}</p></div><div className="px-5 py-4 md:px-7"><p className="text-xs text-emerald-50/55">Remaining</p><p className={`mt-1 text-xl font-black ${remaining < 0 ? "text-red-200" : ""}`}>{formatCurrency(remaining)}</p></div></div>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[[CircleDollarSign, "Budget used", `${burn}%`], [TrendingUp, "Approved expenses", String(approved)], [Clock3, "Awaiting review", String(pending)], [ReceiptText, "Total claims", String(expenses.length)]] .map(([Icon, label, value]) => { const MetricIcon = Icon as typeof CircleDollarSign; return <div className="card flex items-center gap-3 p-4" key={String(label)}><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><MetricIcon size={18} /></span><div><p className="text-xs text-slate-500">{String(label)}</p><p className="mt-0.5 text-lg font-black">{String(value)}</p></div></div>; })}</div>
      <section className="card mt-5 p-5"><div className="flex items-end justify-between gap-4"><div><h2 className="font-black">Budget progress</h2><p className="mt-1 text-sm text-slate-500">{formatCurrency(spent)} of {formatCurrency(allocated)}</p></div><strong className={burn > 100 ? "text-red-700" : "text-slate-700"}>{burn}%</strong></div><div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${burn >= 100 ? "bg-red-500" : burn >= 75 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, Math.max(0, burn))}%` }} /></div>{project.archived_at && <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><Archive size={15} />This project is closed to new expense claims.</p>}</section>

      <div className="mt-8"><ExpenseLedger expenses={expensesWithReceipts} projectName={project.name} canManage={canManage} /></div>
      {canManage && <div className="mt-8"><ProjectActivityList activities={activities} /></div>}
    </div>
  </main>;
}
