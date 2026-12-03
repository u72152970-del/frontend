function HomePage() {
  return (
    <section className="grid gap-5">
      <div className="relative overflow-hidden rounded-2xl bg-[#0d5d50] p-6 shadow-[0_12px_35px_rgba(15,23,42,0.12)] sm:p-8 lg:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[40px] border-white/5" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Your business workspace</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Welcome to ARInfotek</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
            Keep the people, products, and everyday tools that power your business organised in one place.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Workspace essentials</p>
        <h2 className="mt-1 text-lg font-bold text-slate-950">Everything has its place</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          A well-organised workspace makes it easier to find information and keep daily work moving.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ['C', 'blue', 'Customer relationships', 'Keep important contact details and customer information organised.'],
            ['P', 'amber', 'Products and services', 'Keep your catalogue clear, consistent, and easy to review.'],
            ['W', 'green', 'Everyday workflow', 'Bring your essential business tools together in one familiar place.'],
          ].map(([letter, color, title, description]) => (
            <article key={title} className="rounded-xl border border-slate-200 p-4">
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg font-bold ${
                color === 'blue' ? 'bg-blue-50 text-blue-700' :
                color === 'amber' ? 'bg-amber-50 text-amber-700' :
                'bg-[#edf7f4] text-[#0d5d50]'
              }`} aria-hidden="true">{letter}</span>
              <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-5 text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">A simpler routine</p>
          <h2 className="mt-1 text-lg font-bold text-slate-950">Start with the essentials</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              ['01', 'Stay organised', 'Keep useful business information together.'],
              ['02', 'Work with clarity', 'Make everyday details easier to find.'],
              ['03', 'Keep moving', 'Spend less time searching and more time working.'],
            ].map(([number, title, description]) => (
              <div key={number} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf7f4] text-[10px] font-bold text-[#0d5d50]">{number}</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-2xl border border-[#d6ebe5] bg-[#edf7f4] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0d5d50]">A workspace that works for you</p>
          <h2 className="mt-2 text-lg font-bold text-slate-950">One clear place to begin</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use the navigation above to move between your workspace areas. Your home page is here whenever you need a fresh overview.
          </p>
        </aside>
      </div>
    </section>
  )
}

export default HomePage
