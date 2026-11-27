import { Archive, Check, CirclePlus, Pencil, RotateCcw, Upload, X } from "lucide-react";
import type { ProjectActivity } from "@/lib/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const activityMeta = {
  project_created: { label: "Project created", Icon: CirclePlus, tone: "bg-emerald-50 text-emerald-700" },
  project_updated: { label: "Project details updated", Icon: Pencil, tone: "bg-blue-50 text-blue-700" },
  project_archived: { label: "Project cancelled", Icon: Archive, tone: "bg-slate-100 text-slate-700" },
  project_restored: { label: "Project restored", Icon: RotateCcw, tone: "bg-emerald-50 text-emerald-700" },
  expense_submitted: { label: "Expense submitted", Icon: Upload, tone: "bg-amber-50 text-amber-700" },
  expense_approved: { label: "Expense approved", Icon: Check, tone: "bg-emerald-50 text-emerald-700" },
  expense_rejected: { label: "Expense rejected", Icon: X, tone: "bg-red-50 text-red-700" },
} as const;

function detailText(activity: ProjectActivity) {
  if (activity.action === "project_updated") {
    const nameChanged = activity.details.old_name !== activity.details.new_name;
    const budgetChanged = activity.details.old_budget !== activity.details.new_budget;
    if (nameChanged && budgetChanged) return `${activity.details.old_name} renamed to ${activity.details.new_name}; budget changed from ${formatCurrency(Number(activity.details.old_budget))} to ${formatCurrency(Number(activity.details.new_budget))}.`;
    if (nameChanged) return `${activity.details.old_name} renamed to ${activity.details.new_name}.`;
    if (budgetChanged) return `Budget changed from ${formatCurrency(Number(activity.details.old_budget))} to ${formatCurrency(Number(activity.details.new_budget))}.`;
  }
  if (activity.action.startsWith("expense_")) return `${activity.details.description ?? "Expense"} · ${formatCurrency(Number(activity.details.amount ?? 0))}`;
  if (activity.action === "project_created") return `Initial budget: ${formatCurrency(Number(activity.details.allocated_budget ?? 0))}`;
  return activity.action === "project_archived" ? "New expense claims were closed." : activity.action === "project_restored" ? "New expense claims were reopened." : "";
}

export function ProjectActivityList({ activities }: { activities: ProjectActivity[] }) {
  return <section><div className="mb-3"><h2 className="text-lg font-black">Activity trail</h2><p className="mt-0.5 text-sm text-slate-500">Project changes and expense decisions, newest first.</p></div><div className="card overflow-hidden">{activities.length ? <ol className="divide-y divide-slate-100">{activities.map(activity => { const { label, Icon, tone } = activityMeta[activity.action]; return <li key={activity.id} className="flex gap-3 p-4"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={16} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><p className="font-bold">{label}</p><time className="text-xs text-slate-400">{formatDateTime(activity.created_at)}</time></div><p className="mt-1 text-sm text-slate-600">{detailText(activity)}</p><p className="mt-1 text-xs text-slate-400">{activity.actor?.full_name || activity.actor?.email || (activity.details.historical ? "Imported record" : "System")}</p></div></li>; })}</ol> : <div className="p-8 text-center text-sm text-slate-500">No activity recorded yet.</div>}</div></section>;
}
