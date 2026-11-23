"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AtSign, BadgeCheck, LoaderCircle, Save, ShieldCheck, UserRound } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [savedName, setSavedName] = useState(profile.full_name ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const trimmedName = fullName.trim();
  const unchanged = trimmedName === savedName;

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setMessage("Enter a name between 2 and 80 characters.");
      return;
    }

    setSaving(true);
    const { data, error } = await createClient()
      .from("users")
      .update({ full_name: trimmedName })
      .eq("id", profile.id)
      .select("full_name")
      .single();

    if (error || !data) {
      setMessage("Your changes could not be saved. Try again in a moment.");
      setSaving(false);
      return;
    }

    setFullName(data.full_name);
    setSavedName(data.full_name);
    setSuccess(true);
    setMessage("Profile updated.");
    setSaving(false);
    router.refresh();
  }

  return <div className="mx-auto max-w-4xl px-5 py-9 sm:py-14">
    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-600"><ArrowLeft aria-hidden="true" size={16} />Back to dashboard</Link>
    <div className="mt-6 max-w-2xl">
      <h1 className="text-3xl font-black tracking-[-.03em] sm:text-4xl">Your profile</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">Choose the name shown beside your expenses and around your society workspace.</p>
    </div>

    <div className="card mt-8 overflow-hidden">
      <div className="border-b border-slate-200 bg-[#113a29] px-6 py-7 text-white sm:px-8">
        <div className="flex items-center gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/10 text-emerald-200"><UserRound aria-hidden="true" size={24} /></span><div className="min-w-0"><p className="truncate text-xl font-black">{profile.full_name ?? profile.email}</p><p className="mt-1 text-sm capitalize text-emerald-100/70">{profile.role} account</p></div></div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,.8fr)]">
        <form className="p-6 sm:p-8" onSubmit={saveProfile}>
          <h2 className="text-lg font-black">Personal details</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">This name can be changed whenever you need.</p>
          {message && <div className="mt-5" aria-live="polite"><Alert message={message} success={success} /></div>}
          <div className="mt-6"><label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="full-name">Full name</label><input id="full-name" className="field text-base" value={fullName} onChange={event => { setFullName(event.target.value); setMessage(""); setSuccess(false); }} autoComplete="name" minLength={2} maxLength={80} required /></div>
          <button className="btn-primary mt-6 w-full py-3 sm:w-auto" type="submit" disabled={saving || unchanged}>{saving ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Saving changes</> : <><Save aria-hidden="true" size={16} />Save changes</>}</button>
        </form>

        <aside className="border-t border-slate-200 bg-slate-50/70 p-6 sm:p-8 lg:border-l lg:border-t-0">
          <h2 className="text-lg font-black">Account details</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">These details are protected and cannot be changed here.</p>
          <dl className="mt-6 space-y-5">
            <div className="flex gap-3"><AtSign aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" /><div className="min-w-0"><dt className="text-xs font-bold text-slate-500">Email address</dt><dd className="mt-1 break-all text-sm font-bold text-slate-800">{profile.email}</dd></div></div>
            <div className="flex gap-3"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" /><div><dt className="text-xs font-bold text-slate-500">Workspace role</dt><dd className="mt-1 text-sm font-bold capitalize text-slate-800">{profile.role}</dd></div></div>
          </dl>
          <div className="mt-7 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"><BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>Your role is managed by the society to keep budget permissions secure.</p></div>
        </aside>
      </div>
    </div>
  </div>;
}
