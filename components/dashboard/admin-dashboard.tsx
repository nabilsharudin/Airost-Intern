"use client";

import { useState } from "react";
import { ShieldCheck, UserRound, UsersRound } from "lucide-react";
import type { Expense, Profile, Project } from "@/lib/types";
import { MemberDashboard } from "./member-dashboard";
import { TreasurerDashboard } from "./treasurer-dashboard";
import { UserRoleManager } from "./user-role-manager";

type AdminView = "treasurer" | "member" | "users";

const views = [
  { id: "treasurer", label: "Treasurer", Icon: ShieldCheck },
  { id: "member", label: "Member", Icon: UserRound },
  { id: "users", label: "Users", Icon: UsersRound },
] as const;

export function AdminDashboard({ profile, projects, memberExpenses, pendingExpenses, expenses, users }: {
  profile: Profile;
  projects: Project[];
  memberExpenses: Expense[];
  pendingExpenses: Expense[];
  expenses: Expense[];
  users: Profile[];
}) {
  const [view, setView] = useState<AdminView>("treasurer");

  return <>
    <div className="mx-auto max-w-[1440px] px-4 pt-6 md:px-7">
      <section className="overflow-hidden rounded-2xl bg-[#113a29] text-white shadow-sm">
        <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-200"><ShieldCheck aria-hidden="true" size={19} /></span><div><p className="font-black">Admin workspace</p><p className="mt-0.5 text-sm text-emerald-50/65">Choose the tools you need without changing your account role.</p></div></div>
          <nav className="grid grid-cols-3 rounded-xl bg-black/15 p-1" aria-label="Admin workspace view">
            {views.map(({ id, label, Icon }) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)} className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${view === id ? "bg-white text-[#113a29] shadow-sm" : "text-emerald-50/70 hover:bg-white/10 hover:text-white"}`}><Icon aria-hidden="true" size={15} />{label}</button>)}
          </nav>
        </div>
      </section>
    </div>

    {view === "treasurer" && <TreasurerDashboard projects={projects} pendingExpenses={pendingExpenses} expenses={expenses} />}
    {view === "member" && <MemberDashboard profile={profile} projects={projects} expenses={memberExpenses} />}
    {view === "users" && <UserRoleManager users={users} />}
  </>;
}
