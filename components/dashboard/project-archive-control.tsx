"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, LoaderCircle, RotateCcw, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Project } from "@/lib/types";

export function ProjectArchiveControl({ project, prominent = false }: { project: Project; prominent?: boolean }) {
  const router = useRouter();
  const archived = Boolean(project.archived_at);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function updateArchiveState() {
    setLoading(true);
    setError("");
    const { error: updateError } = await createClient()
      .from("projects")
      .update({ archived_at: archived ? null : new Date().toISOString() })
      .eq("id", project.id)
      .select("id")
      .single();

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setConfirming(false);
    setLoading(false);
    router.refresh();
  }

  return <>
    <button type="button" onClick={() => { setError(""); setConfirming(true); }} className={prominent ? `flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${archived ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" : "border-white/20 bg-white/10 text-white hover:bg-white/15"}` : `flex items-center gap-2 text-xs font-bold transition-colors ${archived ? "text-emerald-700 hover:text-emerald-900" : "text-slate-500 hover:text-red-700"}`}>
      {archived ? <RotateCcw size={14} /> : <Archive size={14} />}
      {archived ? "Restore project" : "Cancel project"}
    </button>

    {confirming && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4" role="presentation" onMouseDown={event => { if (event.currentTarget === event.target && !loading) setConfirming(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby={`archive-title-${project.id}`} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${archived ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{archived ? <RotateCcw size={20} /> : <Archive size={20} />}</span><button type="button" aria-label="Close" disabled={loading} onClick={() => setConfirming(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button></div>
        <h2 id={`archive-title-${project.id}`} className="mt-4 text-xl font-black">{archived ? "Restore this project?" : "Cancel this project?"}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{archived ? <>Members will see <strong>{project.name}</strong> again and can submit new expense claims.</> : <><strong>{project.name}</strong> will close to new claims. Existing expenses and budget history will remain available.</>}</p>
        {error && <div className="mt-4"><Alert message={error} /></div>}
        <div className="mt-6 grid grid-cols-2 gap-3"><button type="button" className="btn-secondary" disabled={loading} onClick={() => setConfirming(false)}>Keep unchanged</button><button type="button" disabled={loading} onClick={updateArchiveState} className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${archived ? "bg-emerald-700 hover:bg-emerald-800" : "bg-red-600 hover:bg-red-700"}`}>{loading ? <LoaderCircle className="size-4 animate-spin" /> : archived ? <RotateCcw size={15} /> : <Archive size={15} />}{loading ? "Saving" : archived ? "Restore project" : "Cancel project"}</button></div>
      </section>
    </div>}
  </>;
}
