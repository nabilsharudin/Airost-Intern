export default function OnboardingLoading() {
  return <main className="grid min-h-screen bg-[#f7faf8] lg:grid-cols-[.9fr_1.1fr]">
    <section className="hidden bg-[#113a29] lg:block" />
    <section className="grid place-items-center px-6 py-12">
      <div className="w-full max-w-xl space-y-5">
        <div className="skeleton h-5 w-36" />
        <div className="skeleton h-12 w-4/5" />
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-12 w-full" />
      </div>
    </section>
  </main>;
}
