"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChartNoAxesCombined, Check, Layers3, LoaderCircle, ReceiptText, ShieldCheck, UserRound, UsersRound, WalletCards } from "lucide-react";
import { Brand } from "@/components/brand";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Profile } from "@/lib/types";

const steps = ["Welcome", "Your profile", "How it works"];

const roleGuides = {
  member: [
    [WalletCards, "Choose the right project", "Match each expense to the budget it belongs to."],
    [ReceiptText, "Send the details once", "Add the amount, purpose and a clear receipt."],
    [BadgeCheck, "Track the decision", "See whether your claim is pending, approved or rejected."],
  ],
  treasurer: [
    [ChartNoAxesCombined, "Set project budgets", "Create a clear allocation before spending begins."],
    [ReceiptText, "Review every receipt", "Compare each request with its supporting document."],
    [ShieldCheck, "Keep totals trustworthy", "Approvals update project spending automatically."],
  ],
  admin: [
    [Layers3, "Work across both views", "Move between member and treasurer tools without changing your role."],
    [UsersRound, "Manage society access", "See every user and assign member or treasurer responsibilities."],
    [ShieldCheck, "Protect admin access", "Admin roles remain SQL-only and cannot be delegated from the app."],
  ],
} as const;

export function OnboardingFlow({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const guide = roleGuides[profile.role];
  const roleArticle = profile.role === "admin" ? "an" : "a";

  function continueFromProfile(event: React.FormEvent) {
    event.preventDefault();
    const value = fullName.trim();
    if (value.length < 2) {
      setError("Enter the name you want your society team to see.");
      return;
    }
    setFullName(value);
    setError("");
    setStep(2);
  }

  async function finish() {
    setSaving(true);
    setError("");
    const { error: updateError } = await createClient()
      .from("users")
      .update({ full_name: fullName.trim(), onboarding_completed_at: new Date().toISOString() })
      .eq("id", profile.id);

    if (updateError) {
      setError("Your profile could not be saved. Try again in a moment.");
      setSaving(false);
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  }

  return <main className="min-h-screen bg-[#f7faf8] lg:grid lg:grid-cols-[minmax(320px,.9fr)_minmax(0,1.1fr)]">
    <section className="relative overflow-hidden bg-[#113a29] px-6 py-8 text-white lg:min-h-screen lg:px-12 lg:py-10">
      <div className="absolute inset-0 opacity-20 grid-texture" />
      <div className="relative flex h-full flex-col">
        <Brand light />
        <div className="my-12 max-w-lg lg:my-auto">
          <p className="text-sm font-bold text-emerald-300">Your budget path</p>
          <h1 className="mt-3 text-4xl font-black leading-tight tracking-[-.035em] sm:text-5xl">From receipt to a clear decision.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-emerald-50/75">ClubLedger keeps the handoff simple: members submit the evidence, treasurers protect the budget, and everyone sees what happened.</p>
        </div>
        <div className="relative flex items-center gap-3 border-t border-white/15 pt-5">
          <span className="grid size-10 place-items-center rounded-full bg-white/10 text-emerald-200">{profile.role === "member" ? <UserRound size={19} /> : <ShieldCheck size={19} />}</span>
          <div><p className="text-sm font-bold capitalize">{profile.role} account</p><p className="text-sm text-emerald-50/60">{profile.email}</p></div>
        </div>
      </div>
    </section>

    <section className="flex min-h-[620px] items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
      <div className="w-full max-w-xl">
        <div className="mb-10" aria-label={`Step ${step + 1} of ${steps.length}: ${steps[step]}`}>
          <div className="mb-3 flex items-center justify-between text-sm"><span className="font-bold text-emerald-700">Step {step + 1} of {steps.length}</span><span className="text-slate-500">{steps[step]}</span></div>
          <div className="grid grid-cols-3 gap-2" aria-hidden="true">{steps.map((label, index) => <span key={label} className={`h-1.5 rounded-full ${index <= step ? "bg-emerald-600" : "bg-slate-200"}`} />)}</div>
        </div>

        {error && <div className="mb-6"><Alert message={error} /></div>}

        {step === 0 && <div>
          <span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><ReceiptText aria-hidden="true" /></span>
          <h2 className="mt-6 text-3xl font-black tracking-[-.025em] sm:text-4xl">Welcome to your society workspace.</h2>
          <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">We will set up the essentials, then show you exactly what your {profile.role} account can do.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Clear budgets", "Receipt history", "Visible decisions"].map(item => <div key={item} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-bold text-slate-700"><Check aria-hidden="true" className="mb-3 size-4 text-emerald-600" />{item}</div>)}
          </div>
          <button type="button" className="btn-primary mt-8 w-full py-3 text-base" onClick={() => setStep(1)}>Set up my account</button>
        </div>}

        {step === 1 && <form onSubmit={continueFromProfile}>
          <span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><UserRound aria-hidden="true" /></span>
          <h2 className="mt-6 text-3xl font-black tracking-[-.025em] sm:text-4xl">What should your team call you?</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">Use your real name so expense records and approvals are easy to recognise.</p>
          <div className="mt-8"><label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="full-name">Full name</label><input id="full-name" className="field text-base" value={fullName} onChange={event => setFullName(event.target.value)} autoComplete="name" minLength={2} maxLength={80} placeholder="e.g. Nabil Ikhwan" autoFocus required /></div>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row"><button type="button" className="btn-secondary flex-1 py-3 text-base" onClick={() => { setError(""); setStep(0); }}>Back</button><button type="submit" className="btn-primary flex-1 py-3 text-base">Continue</button></div>
        </form>}

        {step === 2 && <div>
          <span className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><BadgeCheck aria-hidden="true" /></span>
          <h2 className="mt-6 text-3xl font-black tracking-[-.025em] sm:text-4xl">You are ready, {fullName.split(/\s+/)[0]}.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">Here is the path you will use most often as {roleArticle} {profile.role}.</p>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
            {guide.map(([Icon, title, description]) => <div key={title} className="flex gap-4 py-5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Icon aria-hidden="true" size={19} /></span><div><h3 className="text-base font-black">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{description}</p></div></div>)}
          </div>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row"><button type="button" className="btn-secondary flex-1 py-3 text-base" disabled={saving} onClick={() => { setError(""); setStep(1); }}>Back</button><button type="button" className="btn-primary flex-1 py-3 text-base" disabled={saving} onClick={finish}>{saving ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Saving profile</> : "Open my dashboard"}</button></div>
        </div>}
      </div>
    </section>
  </main>;
}
