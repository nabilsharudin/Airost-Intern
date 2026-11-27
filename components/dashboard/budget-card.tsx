import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Project } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
export function BudgetCard({ project, detailed = false, action, archived = false, href }: { project: Project; detailed?: boolean; action?: ReactNode; archived?: boolean; href?: string }) {
  const percentage = project.allocated_budget ? Math.min(100, Math.round((Number(project.current_spent) / Number(project.allocated_budget)) * 100)) : 0;
  const remaining = Number(project.allocated_budget) - Number(project.current_spent);
  const tone = percentage >= 90 ? "bg-red-500" : percentage >= 70 ? "bg-amber-400" : "bg-emerald-500";
  const content = <><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-wider text-slate-400 uppercase">{archived ? "Archived budget" : "Project budget"}</p><h3 className="mt-1 text-lg font-black">{project.name}</h3></div><span className={`grid size-8 shrink-0 place-items-center rounded-full transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${archived ? "bg-slate-200 text-slate-500" : "bg-emerald-50 text-emerald-700"}`}><ArrowUpRight size={16} /></span></div>
    <div className="mt-7 flex items-end justify-between"><div><p className="text-xs text-slate-500">Remaining</p><p className="mt-1 text-xl font-black">{formatCurrency(remaining)}</p></div><p className="text-sm font-black text-slate-500">{percentage}%</p></div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${tone}`} style={{ width: `${percentage}%` }} /></div>
    <div className="mt-3 flex justify-between text-xs text-slate-500"><span>{formatCurrency(project.current_spent)} spent</span><span>{formatCurrency(project.allocated_budget)} total</span></div>
    {detailed && <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">{archived ? "Closed to new expense claims" : percentage >= 90 ? "Budget needs attention" : percentage >= 70 ? "Spend is approaching the limit" : "Spending is on track"}</p>}</>;
  return <article className={`card overflow-hidden ${archived ? "border-slate-200 bg-slate-50/70 shadow-none" : ""}`}>
    {href ? <Link href={href} className="group block p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600" aria-label={`Open ${project.name} expense tracker`}>{content}</Link> : <div className="p-5">{content}</div>}
    {action && <div className="border-t border-slate-100 px-5 pt-3 pb-5">{action}</div>}
  </article>;
}
