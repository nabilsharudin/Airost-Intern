"use client";

import { useMemo, useState } from "react";
import { Download, ExternalLink, FileText, Search, SlidersHorizontal } from "lucide-react";
import type { Expense, ExpenseStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ExpenseReviewControl } from "./expense-review-control";

const statusStyles: Record<ExpenseStatus, string> = {
  pending: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
};

function csvCell(value: string | number) {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function ExpenseLedger({ expenses, projectName, canManage }: { expenses: Expense[]; projectName: string; canManage: boolean }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | ExpenseStatus>("all");
  const [member, setMember] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const members = useMemo(() => Array.from(new Map(expenses.map(expense => [expense.user_id, { id: expense.user_id, label: expense.users?.full_name || expense.users?.email || "Member" }])).values()).sort((a, b) => a.label.localeCompare(b.label)), [expenses]);
  const filtered = useMemo(() => expenses.filter(expense => {
    const needle = query.trim().toLowerCase();
    const submitter = `${expense.users?.full_name ?? ""} ${expense.users?.email ?? ""}`.toLowerCase();
    if (needle && !expense.description.toLowerCase().includes(needle) && !submitter.includes(needle)) return false;
    if (status !== "all" && expense.status !== status) return false;
    if (member !== "all" && expense.user_id !== member) return false;
    const submitted = new Date(expense.submitted_at).getTime();
    if (dateFrom && submitted < new Date(`${dateFrom}T00:00:00`).getTime()) return false;
    if (dateTo && submitted > new Date(`${dateTo}T23:59:59.999`).getTime()) return false;
    return true;
  }), [dateFrom, dateTo, expenses, member, query, status]);

  function exportCsv() {
    const rows = [
      ["Date", "Description", "Submitted by", "Email", "Amount (MYR)", "Status", "Receipt"],
      ...filtered.map(expense => [
        new Date(expense.submitted_at).toISOString(),
        expense.description,
        expense.users?.full_name ?? "",
        expense.users?.email ?? "",
        Number(expense.amount).toFixed(2),
        expense.status,
        expense.receipt_url ? "Attached" : "None",
      ]),
    ];
    const csv = `\uFEFF${rows.map(row => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "project"}-expenses.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filtersActive = Boolean(query || status !== "all" || member !== "all" || dateFrom || dateTo);
  return <section>
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-black">Expense ledger</h2><p className="mt-0.5 text-sm text-slate-500">{filtered.length} of {expenses.length} expense{expenses.length === 1 ? "" : "s"}</p></div><button type="button" className="btn-secondary" disabled={!filtered.length} onClick={exportCsv}><Download size={15} />Export CSV</button></div>
    <div className="card overflow-hidden">
      <div className={`grid gap-3 border-b border-slate-100 bg-slate-50/70 p-4 md:grid-cols-2 ${canManage ? "xl:grid-cols-[minmax(220px,1fr)_160px_190px_150px_150px]" : "xl:grid-cols-[minmax(260px,1fr)_170px_160px_160px]"}`}><label className="field-with-leading-icon"><Search aria-hidden="true" size={16} /><input aria-label="Search expenses" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search description or member" /></label><select className="field" aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value as "all" | ExpenseStatus)}><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>{canManage && <select className="field" aria-label="Filter by member" value={member} onChange={event => setMember(event.target.value)}><option value="all">All members</option>{members.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}<input className="field" aria-label="Expenses from date" type="date" value={dateFrom} onChange={event => setDateFrom(event.target.value)} /><input className="field" aria-label="Expenses to date" type="date" value={dateTo} onChange={event => setDateTo(event.target.value)} /></div>
      {filtered.length ? <><div className="divide-y divide-slate-100 md:hidden">{filtered.map(expense => <article key={expense.id} className="p-4"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><h3 className="font-bold">{expense.description}</h3><p className="mt-1 truncate text-xs text-slate-500">{expense.users?.full_name || expense.users?.email || "Member"} · {formatDate(expense.submitted_at)}</p></div><strong className="shrink-0">{formatCurrency(expense.amount)}</strong></div><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[expense.status]}`}>{expense.status}</span>{expense.signedReceiptUrl ? <a href={expense.signedReceiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><FileText size={14} />Receipt <ExternalLink size={11} /></a> : <span className="text-xs text-slate-400">No receipt</span>}</div>{canManage && expense.status === "pending" && <ExpenseReviewControl expenseId={expense.id} />}</div></article>)}</div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[880px] text-left text-sm"><thead className="border-b border-slate-100 bg-white text-xs text-slate-500"><tr><th className="px-4 py-3 font-bold">Expense</th><th className="px-4 py-3 font-bold">Submitted by</th><th className="px-4 py-3 font-bold">Date</th><th className="px-4 py-3 text-right font-bold">Amount</th><th className="px-4 py-3 font-bold">Status</th><th className="px-4 py-3 font-bold">Receipt</th>{canManage && <th className="px-4 py-3 font-bold">Review</th>}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(expense => <tr key={expense.id} className="align-top hover:bg-slate-50/70"><td className="max-w-xs px-4 py-4 font-bold text-slate-900">{expense.description}</td><td className="px-4 py-4"><span className="block font-bold">{expense.users?.full_name || "Member"}</span><span className="mt-0.5 block max-w-48 truncate text-xs text-slate-500">{expense.users?.email}</span></td><td className="whitespace-nowrap px-4 py-4 text-slate-600">{formatDate(expense.submitted_at)}</td><td className="whitespace-nowrap px-4 py-4 text-right font-black">{formatCurrency(expense.amount)}</td><td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[expense.status]}`}>{expense.status}</span></td><td className="px-4 py-4">{expense.signedReceiptUrl ? <a href={expense.signedReceiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-900"><FileText size={15} />Open <ExternalLink size={12} /></a> : <span className="text-slate-400">None</span>}</td>{canManage && <td className="px-4 py-3">{expense.status === "pending" ? <ExpenseReviewControl expenseId={expense.id} /> : <span className="text-xs text-slate-400">Reviewed</span>}</td>}</tr>)}</tbody></table></div></> : <div className="px-6 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><SlidersHorizontal size={20} /></span><h3 className="mt-3 font-black">No matching expenses</h3><p className="mt-1 text-sm text-slate-500">{filtersActive ? "Change or clear the filters to see more results." : "Submitted expenses will appear here."}</p>{filtersActive && <button type="button" className="mt-4 text-sm font-bold text-emerald-700" onClick={() => { setQuery(""); setStatus("all"); setMember("all"); setDateFrom(""); setDateTo(""); }}>Clear filters</button>}</div>}
    </div>
  </section>;
}
