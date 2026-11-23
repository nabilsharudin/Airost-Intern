"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";

export default function ProfileError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-[#f7faf8] p-6">
    <div className="card max-w-md p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle aria-hidden="true" /></span>
      <h1 className="mt-4 text-2xl font-black">We couldn’t load your profile</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Your account is still safe. Try loading it again, or return to the dashboard.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/dashboard" className="btn-secondary"><ArrowLeft size={15} />Dashboard</Link><button className="btn-primary" onClick={reset}><RotateCcw size={15} />Try again</button></div>
    </div>
  </main>;
}
