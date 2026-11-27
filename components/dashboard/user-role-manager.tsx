"use client";

import { useMemo, useState } from "react";
import { LoaderCircle, LockKeyhole, Search, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/supabaseClient";
import type { Profile, Role } from "@/lib/types";

type AssignableRole = Exclude<Role, "admin">;

const roleStyles: Record<Role, string> = {
  member: "bg-slate-100 text-slate-700",
  treasurer: "bg-emerald-100 text-emerald-800",
  admin: "bg-amber-100 text-amber-900",
};

export function UserRoleManager({ users }: { users: Profile[] }) {
  const [profiles, setProfiles] = useState(users);
  const [drafts, setDrafts] = useState<Record<string, AssignableRole>>(() => Object.fromEntries(users.filter(user => user.role !== "admin").map(user => [user.id, user.role as AssignableRole])));
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return profiles;
    return profiles.filter(user => `${user.full_name ?? ""} ${user.email} ${user.role}`.toLowerCase().includes(value));
  }, [profiles, query]);

  const counts = profiles.reduce<Record<Role, number>>((total, user) => {
    total[user.role] += 1;
    return total;
  }, { member: 0, treasurer: 0, admin: 0 });

  async function updateRole(user: Profile) {
    const nextRole = drafts[user.id];
    if (!nextRole || nextRole === user.role || user.role === "admin") return;

    setSavingId(user.id);
    setMessage("");
    setSuccess(false);
    const { error } = await createClient().rpc("set_user_role", {
      target_user_id: user.id,
      new_role: nextRole,
    });

    if (error) {
      setMessage("The role could not be changed. Refresh the page and try again.");
      setSavingId(null);
      return;
    }

    setProfiles(current => current.map(item => item.id === user.id ? { ...item, role: nextRole } : item));
    setMessage(`${user.full_name ?? user.email} is now a ${nextRole}.`);
    setSuccess(true);
    setSavingId(null);
  }

  return <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-7">
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div><p className="text-sm font-bold text-emerald-700">Access control</p><h1 className="mt-1 text-3xl font-black tracking-tight">Society users</h1><p className="mt-1 max-w-2xl text-slate-500">Review every account and assign day-to-day member or treasurer responsibilities.</p></div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {(["member", "treasurer", "admin"] as Role[]).map(role => <div key={role} className="card min-w-20 px-3 py-2"><p className="text-lg font-black">{counts[role]}</p><p className="text-[11px] capitalize text-slate-500">{role}</p></div>)}
      </div>
    </div>

    {message && <div className="mt-6"><Alert message={message} success={success} /></div>}

    <div className="card mt-6 overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm"><Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field field-with-leading-icon" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, email or role" aria-label="Search users" /></div>
        <p className="text-xs text-slate-500">Admin access is assigned through SQL only.</p>
      </div>

      <div className="hidden grid-cols-[minmax(0,1fr)_140px_300px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold text-slate-500 md:grid"><span>User</span><span>Current role</span><span>Change access</span></div>
      <div className="divide-y divide-slate-100">
        {filtered.map(user => {
          const isAdmin = user.role === "admin";
          const draft = isAdmin ? "admin" : drafts[user.id];
          const isSaving = savingId === user.id;
          return <div key={user.id} className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_140px_300px] md:items-center">
            <div className="flex min-w-0 items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-full ${isAdmin ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>{isAdmin ? <ShieldCheck aria-hidden="true" size={17} /> : <UserRound aria-hidden="true" size={17} />}</span><div className="min-w-0"><p className="truncate text-sm font-black">{user.full_name ?? "Name not set"}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div></div>
            <div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${roleStyles[user.role]}`}>{user.role}</span></div>
            {isAdmin ? <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"><LockKeyhole aria-hidden="true" size={14} />Protected · SQL only</div> : <div className="grid grid-cols-[1fr_auto] gap-2"><select className="field py-2" value={draft} disabled={savingId !== null} onChange={event => { setDrafts(current => ({ ...current, [user.id]: event.target.value as AssignableRole })); setMessage(""); }} aria-label={`Role for ${user.email}`}><option value="member">Member</option><option value="treasurer">Treasurer</option></select><button type="button" className="btn-primary min-w-24 px-3 py-2" disabled={savingId !== null || draft === user.role} onClick={() => updateRole(user)}>{isSaving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : "Update role"}</button></div>}
          </div>;
        })}
        {!filtered.length && <div className="px-6 py-12 text-center"><UsersRound aria-hidden="true" className="mx-auto text-slate-300" size={30} /><p className="mt-3 font-black">No users found</p><p className="mt-1 text-sm text-slate-500">Try a different name, email or role.</p></div>}
      </div>
    </div>
  </div>;
}
