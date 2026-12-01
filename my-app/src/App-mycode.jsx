const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600";

const fields = [
  { label: "Item Name", name: "itemName", type: "text", align: "" },
  { label: "Item Code", name: "itemCode", type: "text", align: "" },
  { label: "Unit Price", name: "unitPrice", type: "number", align: "text-right", min: "0", max: "9999999999.99", step: "0.01" },
  { label: "Quantity", name: "quantity", type: "number", align: "text-right", min: "0", max: "2147483647", step: "1" },
];

function App() {
  return (
    <main className="min-h-screen bg-blue-100 px-4 py-8 sm:px-6 lg:px-10">
      <form className="mx-auto max-w-6xl">
        <header className="mb-6 flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">
            ARInfotek Billing
          </p>
          <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
            Draft invoice
          </span>
        </header>

        <section className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="text-xl font-bold text-slate-900">Invoice</p>
              <p className="mt-1 text-lg font-bold text-slate-900">#ARI-2026-001</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-slate-600" aria-live="polite">Ready to save</p>
              <button type="button" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                Save invoice
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {fields.map(({ label }) => (
                    <th key={label} className={`px-5 py-4 ${label === "Unit Price" || label === "Quantity" ? "text-right" : ""}`}>
                      {label}
                    </th>
                  ))}
                  <th className="px-5 py-4 text-right">Price</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100 text-sm text-slate-700">
                  {fields.map((field) => (
                    <td key={field.name} className={`px-5 py-5 ${field.align}`}>
                      <input
                        type={field.type}
                        name={field.name}
                        aria-label={field.label}
                        required
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        className={`${inputClass} ${field.align}`}
                      />
                    </td>
                  ))}
                  <td className="px-5 py-5 text-right font-semibold text-slate-950">₹0.00</td>
                  <td className="px-5 py-5">
                    <div className="flex justify-center gap-2">
                      <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white hover:bg-emerald-700" aria-label="Add row" title="Add row">+</button>
                      <button type="button" disabled className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-700" aria-label="Remove row" title="Remove row">-</button>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-brand-50 text-slate-950">
                  <td colSpan="5" className="px-5 py-5 text-right text-sm font-bold uppercase tracking-wider">Total</td>
                  <td className="px-5 py-5 text-right text-xl font-bold">₹0.00</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </form>
    </main>
  );
}

export default App;
