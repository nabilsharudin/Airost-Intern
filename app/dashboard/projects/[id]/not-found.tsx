import Link from "next/link";
import { ArrowLeft, FolderSearch } from "lucide-react";

export default function ProjectNotFound() {
  return <main className="grid min-h-screen place-items-center bg-[#f7faf8] p-6"><div className="card max-w-md p-8 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500"><FolderSearch /></span><h1 className="mt-4 text-2xl font-black">Project not found</h1><p className="mt-2 text-sm leading-6 text-slate-500">This project may have been removed or the link is incorrect.</p><Link href="/dashboard" className="btn-primary mt-6"><ArrowLeft size={15} />Return to dashboard</Link></div></main>;
}
