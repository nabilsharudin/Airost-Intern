import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3, ReceiptText, UsersRound } from "lucide-react";
import type { Expense, ExpenseStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

const statusStyles: Record<ExpenseStatus, string> = {
  pending: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
};

function claimantName(expense: Expense) {
  return expense.users?.full_name || expense.users?.email || "Member";
}

function initials(expense: Expense) {
  const source = expense.users?.full_name || expense.users?.email || "Member";
  return source.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

export function ClaimsTracker({ expenses }: { expenses: Expense[] }) {
  const claimed = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const approved = expenses.filter(expense => expense.status === "approved").reduce((sum, expense) => sum + Number(expense.amount), 0);
  const pending = expenses.filter(expense => expense.status === "pending").reduce((sum, expense) => sum + Number(expense.amount), 0);
  const claimants = new Set(expenses.map(expense => expense.user_id)).size;
  const recent = expenses.slice(0, 12);

  const summary = [
    [ReceiptText, "Total claimed", formatCurrency(claimed)],
    [CheckCircle2, "Approved", formatCurrency(approved)],
    [Clock3, "Pending", formatCurrency(pending)],
    [UsersRound, "Claimants", String(claimants)],
  ] as const;

  return <section className="mt-8">
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="font-black">Claims tracker</h2><p className="mt-0.5 text-xs text-slate-500">Active budgets only. See who claimed, how much, and where each request stands.</p></div>
      <span className="text-xs text-slate-400">Latest {recent.length} of {expenses.length}</span>
    </div>
    <div className="card overflow-hidden">
      <div className="grid grid-cols-2 border-b border-slate-100 bg-[#f7faf8] lg:grid-cols-4">
        {summary.map(([Icon, label, value], index) => <div key={label} className={`flex items-center gap-3 px-4 py-4 ${index % 2 === 0 ? "border-r" : ""} ${index < 2 ? "border-b lg:border-b-0" : ""} border-slate-100 lg:border-r lg:last:border-r-0`}><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><Icon aria-hidden="true" size={16} /></span><div className="min-w-0"><p className="text-[11px] text-slate-500">{label}</p><p className="truncate text-sm font-black sm:text-base">{value}</p></div></div>)}
      </div>
      {recent.length ? <>
        <div className="divide-y divide-slate-100 md:hidden">
          {recent.map(expense => <Link href={`/dashboard/projects/${expense.project_id}`} key={expense.id} className="block p-4 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-xs font-black text-emerald-800">{initials(expense)}</span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-bold">{claimantName(expense)}</p><p className="mt-0.5 truncate text-xs text-slate-500">{expense.projects?.name || "Project"} · {formatDate(expense.submitted_at)}</p></div><strong className="shrink-0 text-sm">{formatCurrency(expense.amount)}</strong></div><div className="mt-2 flex items-center justify-between gap-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${statusStyles[expense.status]}`}>{expense.status}</span><ArrowUpRight aria-hidden="true" size={15} className="text-slate-400" /></div></div></div></Link>)}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs text-slate-500"><tr><th className="px-4 py-3 font-bold">Claimed by</th><th className="px-4 py-3 font-bold">Claim</th><th className="px-4 py-3 font-bold">Project</th><th className="px-4 py-3 font-bold">Date</th><th className="px-4 py-3 text-right font-bold">Amount</th><th className="px-4 py-3 font-bold">Status</th><th className="w-12"><span className="sr-only">Open</span></th></tr></thead>
            <tbody className="divide-y divide-slate-100">{recent.map(expense => <tr key={expense.id} className="group hover:bg-slate-50/70"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-[11px] font-black text-emerald-800">{initials(expense)}</span><div className="min-w-0"><p className="max-w-44 truncate font-bold">{claimantName(expense)}</p>{expense.users?.full_name && <p className="max-w-44 truncate text-xs text-slate-500">{expense.users.email}</p>}</div></div></td><td className="max-w-56 px-4 py-3"><p className="truncate font-medium text-slate-700">{expense.description}</p></td><td className="px-4 py-3 text-slate-600">{expense.projects?.name || "Project"}</td><td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(expense.submitted_at)}</td><td className="whitespace-nowrap px-4 py-3 text-right font-black">{formatCurrency(expense.amount)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[expense.status]}`}>{expense.status}</span></td><td className="px-3 py-3"><Link href={`/dashboard/projects/${expense.project_id}`} aria-label={`Open ${expense.projects?.name || "project"}`} className="grid size-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-emerald-50 hover:text-emerald-800 focus-visible:bg-emerald-50 focus-visible:text-emerald-800"><ArrowUpRight aria-hidden="true" size={16} /></Link></td></tr>)}</tbody>
          </table>
        </div>
      </> : <div className="px-6 py-12 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><ReceiptText size={20} /></span><h3 className="mt-3 font-black">No active claims</h3><p className="mt-1 text-sm text-slate-500">Claims from active budgets will appear here.</p></div>}
    </div>
  </section>;
}
