const navigation = [
  { label: 'Home', view: 'home' },
  { label: 'Invoices', view: 'invoices' },
  { label: 'Customers', view: 'customers' },
  { label: 'Items', view: 'items' },
]

function AppHeader({ activeView, formattedDate, isMenuOpen, onSelectView, onToggleMenu }) {
  return (
    <header className="relative mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onSelectView('home')}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0d5d50] text-lg font-bold text-white shadow-sm"
          aria-label="Go to home"
        >
          AR
        </button>
        <div>
          <p className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-slate-950">
            <span>ARInfotek</span>
            <span aria-label="Cart" role="img" className="text-4xl leading-none">🛒</span>
          </p>
          <p className="text-xs font-medium text-slate-500">Billing workspace</p>
        </div>
      </div>

      <nav className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm md:flex" aria-label="Main navigation">
        {navigation.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelectView(item.view)}
            aria-current={item.view === activeView ? 'page' : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
              item.view === activeView
                ? 'bg-[#edf7f4] text-black'
                : 'text-black hover:bg-slate-50 hover:text-black'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Today</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-700">{formattedDate}</p>
        </div>
        <span className="hidden h-9 w-px bg-slate-200 sm:block" />
        {activeView === 'invoices' && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
            Draft
          </span>
        )}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm md:hidden"
          onClick={onToggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="text-xl leading-none">{isMenuOpen ? '×' : '☰'}</span>
        </button>
      </div>

      {isMenuOpen && (
        <nav id="mobile-navigation" className="absolute right-0 top-full z-10 mt-2 grid w-full max-w-xs gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg md:hidden" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectView(item.view)}
              className={`rounded-lg px-3 py-2.5 text-left text-sm font-bold ${
                item.view === activeView
                  ? 'bg-[#edf7f4] text-black'
                  : 'text-black hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}

export default AppHeader
