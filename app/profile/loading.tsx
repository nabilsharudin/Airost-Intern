import { Brand } from "@/components/brand";

export default function ProfileLoading() {
  return <main className="min-h-screen bg-[#f7faf8]">
    <header className="border-b border-slate-200 bg-white px-4 py-3 md:px-7"><div className="mx-auto max-w-[1440px]"><Brand /></div></header>
    <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-4 h-10 w-64" />
      <div className="skeleton mt-3 h-5 w-96 max-w-full" />
      <div className="skeleton mt-9 h-[420px] w-full rounded-[18px]" />
    </div>
  </main>;
}
