"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/supabaseClient";

export function ExpenseReviewControl({ expenseId }: { expenseId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approved" | "rejected" | null>(null);
  const [error, setError] = useState("");

  async function decide(status: "approved" | "rejected") {
    setLoading(status);
    setError("");
    const { data, error: updateError } = await createClient()
      .from("expenses")
      .update({ status })
      .eq("id", expenseId)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError || !data) {
      setError(updateError?.message ?? "This expense has already been reviewed.");
      setLoading(null);
      return;
    }

    setLoading(null);
    router.refresh();
  }

  return <div className="min-w-36">
    <div className="flex gap-1.5"><button type="button" aria-label="Approve expense" title="Approve" disabled={Boolean(loading)} onClick={() => decide("approved")} className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50">{loading === "approved" ? <LoaderCircle className="size-4 animate-spin" /> : <Check size={15} />}</button><button type="button" aria-label="Reject expense" title="Reject" disabled={Boolean(loading)} onClick={() => decide("rejected")} className="grid size-8 place-items-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50">{loading === "rejected" ? <LoaderCircle className="size-4 animate-spin" /> : <X size={15} />}</button></div>
    {error && <p className="mt-1 max-w-44 text-[11px] leading-4 text-red-700">{error}</p>}
  </div>;
}
