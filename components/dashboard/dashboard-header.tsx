"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Profile } from "@/lib/types";
export function DashboardHeader({ profile }: { profile: Profile }) {
  const router = useRouter();
  async function signOut() { await createClient().auth.signOut(); router.push("/login"); router.refresh(); }
  return <header className="border-b border-[#dfe8e2] bg-white/90 px-4 py-3 backdrop-blur md:px-7"><div className="mx-auto flex max-w-[1440px] items-center justify-between"><Brand /><div className="flex items-center gap-2"><Link href="/profile" className="group flex min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 text-right transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600" aria-label="Edit profile"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800 transition-colors group-hover:bg-emerald-200"><UserRound aria-hidden="true" size={16} /></span><span className="hidden min-w-0 sm:block"><span className="block max-w-52 truncate text-sm font-bold">{profile.full_name ?? profile.email}</span><span className="flex items-center justify-end gap-1 text-xs capitalize text-slate-500">{profile.role === "treasurer" && <ShieldCheck aria-hidden="true" size={12} />}{profile.role}</span></span></Link><button className="btn-secondary size-10 p-0" onClick={signOut} aria-label="Sign out"><LogOut aria-hidden="true" size={16} /></button></div></div></header>;
}
