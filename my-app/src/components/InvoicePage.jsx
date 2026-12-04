import { gstCents, invoiceNumber, money, taxableCents } from '../utils/invoice.js'

function RowInput({ label, value, onChange, disabled, className = '', ...props }) {
  return (
    <input
      {...props}
      value={value}
      onChange={onChange}
      disabled={disabled}
      required
      aria-label={label}
      className={`w-full rounded-lg border border-slate-200 px-3 py-2.5 font-bold text-black outline-none transition placeholder:font-bold placeholder:text-black focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10 ${className}`}
    />
  )
}

function SummaryRow({ label, value, grand = false }) {
  return (
    <div className={`flex items-center justify-between ${grand ? 'border-t border-slate-200 pt-4' : 'text-sm'}`}>
      <dt className={grand ? 'text-sm font-bold uppercase tracking-[0.12em] text-slate-700' : 'font-bold text-black'}>
        {label}
      </dt>
      <dd className={grand ? 'text-2xl font-bold tabular-nums text-[#0d5d50]' : 'font-bold tabular-nums text-slate-900'}>
        {value}
      </dd>
    </div>
  )
}

function InvoicePage({
  rows,
  isSaving,
  saveError,
  saveStatus,
  formattedTime,
  subtotalCents,
  discountTotalCents,
  taxableTotalCents,
  gstTotalCents,
  grandTotalCents,
  onSaveInvoice,
  onRowChange,
  onAddRow,
  onRemoveRow,
}) {
  return (
    <>
      {saveError && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          {saveError}
        </p>
      )}

      <form onSubmit={onSaveInvoice} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-5 border-b border-slate-200 px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0d5d50]">Sales invoice</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">#{invoiceNumber}</h1>
              <span className="text-sm font-bold text-slate-400">{formattedTime}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="mr-1 hidden text-right sm:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Status</p>
              <p className="mt-1 text-sm font-semibold text-slate-600" aria-live="polite">{saveStatus}</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#0d5d50] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#09483d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save invoice'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1260px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-[#fafbfc] text-[11px] font-extrabold uppercase tracking-[0.12em] text-black">
                {['Item Name', 'Item Code', 'Unit Price', 'Quantity', 'Discount (₹)', 'GST Rate', 'Amount', 'GST Amount', 'Actions'].map((heading) => (
                  <th key={heading} className={`px-4 py-4 ${heading === 'Actions' || heading === 'Item Name' || heading === 'Item Code' || heading === 'Unit Price' || heading === 'Quantity' || heading === 'Discount (₹)' || heading === 'GST Rate' || heading === 'Amount' || heading === 'GST Amount' ? 'text-center' : ''} ${heading === 'Item Name' ? 'px-5' : ''}`}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const update = (field) => (event) => onRowChange(row.id, field, event.target.value)
                return (
                  <tr key={row.id} className="border-b border-slate-100 text-sm text-slate-700">
                    <td className="px-5 py-4 text-center">
                      <RowInput type="text" label={`Item ${index + 1} name`} value={row.itemName} onChange={update('itemName')} disabled={isSaving} placeholder="Enter item name" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <RowInput type="text" label={`Item ${index + 1} code`} value={row.itemCode} onChange={update('itemCode')} disabled={isSaving} placeholder="Code" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <RowInput type="number" label={`Item ${index + 1} unit price`} value={row.unitPrice} onChange={update('unitPrice')} disabled={isSaving} min="0" max="9999999999.99" step="0.01" placeholder="0.00" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <RowInput type="number" label={`Item ${index + 1} quantity`} value={row.quantity} onChange={update('quantity')} disabled={isSaving} min="0" max="2147483647" step="1" placeholder="0" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <RowInput type="number" label={`Item ${index + 1} discount amount`} value={row.discountAmount} onChange={update('discountAmount')} disabled={isSaving} min="0" max="9999999999.99" step="0.01" placeholder="0.00" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <RowInput type="number" label={`Item ${index + 1} GST rate`} value={row.gstRate} onChange={update('gstRate')} disabled={isSaving} min="0" max="100" step="0.01" placeholder="0" className="text-center" />
                    </td>
                    <td className="px-4 py-4 text-center font-bold tabular-nums text-slate-950">
                      ₹{money(taxableCents(row))}
                    </td>
                    <td className="px-4 py-4 text-center font-bold tabular-nums text-black">
                      ₹{money(gstCents(row))}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddRow()}
                          disabled={isSaving}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d5d50]/20 bg-[#edf7f4] text-xl font-bold text-black hover:bg-[#dcefe9]"
                          aria-label="Add row"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveRow(row.id)}
                          disabled={rows.length === 1 || isSaving}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-xl font-bold text-black hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Remove row"
                        >
                          −
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col border-t border-slate-200 bg-[#fafbfc] lg:flex-row lg:justify-between">
          <div className="flex items-center gap-2 px-5 py-4 text-xs font-bold text-black lg:px-7">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {rows.length} {rows.length === 1 ? 'item' : 'items'} added
          </div>
          <div className="w-full border-t border-slate-200 bg-white p-5 sm:p-7 lg:w-[420px] lg:border-l lg:border-t-0">
            <dl className="space-y-3">
              <SummaryRow label="Subtotal" value={`₹${money(subtotalCents)}`} />
              <SummaryRow label="Discount" value={`-₹${money(discountTotalCents)}`} />
              <SummaryRow label="Taxable Amount" value={`₹${money(taxableTotalCents)}`} />
              <SummaryRow label="GST" value={`₹${money(gstTotalCents)}`} />
              <SummaryRow label="Grand Total" value={`₹${money(grandTotalCents)}`} grand />
            </dl>
          </div>
        </div>
      </form>
    </>
  )
}

export default InvoicePage
