"use client";

import { AlertCircle } from "lucide-react";

export default function OnboardingError({ retry }: { error: Error; retry: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-[#f7faf8] px-6">
    <div className="card max-w-md p-8 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-red-50 text-red-700"><AlertCircle aria-hidden="true" /></span>
      <h1 className="mt-5 text-2xl font-black tracking-tight">We could not open onboarding</h1>
      <p className="mt-2 text-base leading-7 text-slate-600">Check your connection, then try loading your profile again.</p>
      <button type="button" className="btn-primary mt-6 w-full text-base" onClick={retry}>Try again</button>
    </div>
  </main>;
}
