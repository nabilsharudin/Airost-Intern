"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Pencil, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Project } from "@/lib/types";

export function ProjectEditControl({ project }: { project: Project }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [budget, setBudget] = useState(String(project.allocated_budget));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const cleanName = name.trim();
    const numericBudget = Number(budget);
    if (cleanName.length < 2) return setError("Project name must contain at least 2 characters.");
    if (!Number.isFinite(numericBudget) || numericBudget < 0) return setError("Enter a valid budget of RM 0 or more.");

    setLoading(true);
    setError("");
    const { error: updateError } = await createClient()
      .from("projects")
      .update({ name: cleanName, allocated_budget: numericBudget })
      .eq("id", project.id)
      .select("id")
      .single();

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setOpen(false);
    setLoading(false);
    router.refresh();
  }

  return <>
    <button type="button" onClick={() => { setName(project.name); setBudget(String(project.allocated_budget)); setError(""); setOpen(true); }} className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#113a29] transition-colors hover:bg-emerald-50">
      <Pencil size={15} />Edit project
    </button>
    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4" role="presentation" onMouseDown={event => { if (event.currentTarget === event.target && !loading) setOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="edit-project-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4"><div><h2 id="edit-project-title" className="text-xl font-black">Edit project</h2><p className="mt-1 text-sm text-slate-500">Changes are recorded in the project activity trail.</p></div><button type="button" aria-label="Close" disabled={loading} onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button></div>
        <form className="mt-5 space-y-4" onSubmit={save}>
          {error && <Alert message={error} />}
          <div><label className="label" htmlFor="edit-project-name">Project name</label><input id="edit-project-name" className="field text-slate-900" maxLength={100} required value={name} onChange={event => setName(event.target.value)} /></div>
          <div><label className="label" htmlFor="edit-project-budget">Allocated budget (MYR)</label><input id="edit-project-budget" className="field text-slate-900" type="number" min="0" step="0.01" required value={budget} onChange={event => setBudget(event.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3 pt-2"><button type="button" className="btn-secondary" disabled={loading} onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn-primary" disabled={loading}>{loading ? <LoaderCircle className="size-4 animate-spin" /> : <Pencil size={15} />}{loading ? "Saving" : "Save changes"}</button></div>
        </form>
      </section>
    </div>}
  </>;
}
