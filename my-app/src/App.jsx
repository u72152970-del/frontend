import { useEffect, useState } from 'react'

const invoiceNumber = 'ARI-2026-001'
const maxAmountCents = 999999999999

const createEmptyRow = (id) => ({
  id,
  itemName: '',
  itemCode: '',
  unitPrice: '',
  quantity: '',
  gstRate: '',
})

const calculateRowTotalCents = (row) =>
  Math.round(
    (Number(row.unitPrice) || 0) * (Number(row.quantity) || 0) * 100,
  )

const calculateRowGstCents = (row) => {
  const gstRateHundredths = Math.round((Number(row.gstRate) || 0) * 100)
  return Math.round(
    (calculateRowTotalCents(row) * gstRateHundredths) / 10000,
  )
}

function App() {
  const [rows, setRows] = useState([createEmptyRow(1)])
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveStatus, setSaveStatus] = useState('Ready to save')
  const [currentDateTime, setCurrentDateTime] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentDateTime(new Date())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const formattedDate = currentDateTime.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const formattedTime = currentDateTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  const addRow = () =>
    setRows((currentRows) => [
      ...currentRows,
      createEmptyRow(Math.max(...currentRows.map((row) => row.id)) + 1),
    ])

  const updateRow = (id, field, value) =>
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === id ? { ...row, [field]: value } : row,
      ),
    )

  const markUnsaved = () => {
    setSaveError('')
    setSaveStatus('Unsaved changes')
  }

  const removeRow = (id) =>
    setRows((currentRows) => currentRows.filter((row) => row.id !== id))

  const saveInvoice = async (event) => {
    event.preventDefault()
    setSaveError('')

    const lineTotals = rows.map(calculateRowTotalCents)
    const totalCents = lineTotals.reduce((sum, total) => sum + total, 0)
    const gstCents = rows.reduce(
      (sum, row) => sum + calculateRowGstCents(row),
      0,
    )
    const grandTotalCents = totalCents + gstCents
    if (
      lineTotals.some((total) => !Number.isSafeInteger(total) || total > maxAmountCents) ||
      !Number.isSafeInteger(totalCents) ||
      totalCents > maxAmountCents ||
      rows.some((row) => Number(row.gstRate) < 0 || Number(row.gstRate) > 100) ||
      !Number.isSafeInteger(grandTotalCents) ||
      grandTotalCents > maxAmountCents
    ) {
      setSaveError('Invoice or GST total is out of range.')
      return
    }

    setIsSaving(true)
    setSaveStatus('Saving...')

    try {
      const response = await fetch(`/api/invoices/${invoiceNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subtotalAmount: totalCents / 100,
          gstAmount: gstCents / 100,
          totalAmount: grandTotalCents / 100,
          items: rows.map((row, index) => ({
            lineNumber: index + 1,
            itemName: row.itemName.trim(),
            itemCode: row.itemCode.trim(),
            unitPrice: Number(row.unitPrice),
            quantity: Number(row.quantity),
            lineTotal: calculateRowTotalCents(row) / 100,
            gstRate: Number(row.gstRate),
            gstAmount: calculateRowGstCents(row) / 100,
          })),
        }),
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Unable to save invoice')
      }

      setSaveStatus('Saved to database')
    } catch (error) {
      setSaveStatus('Save failed')
      setSaveError(`Could not save invoice: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  const totalCents = rows.reduce(
    (sum, row) => sum + calculateRowTotalCents(row),
    0,
  )
  const gstCents = rows.reduce(
    (sum, row) => sum + calculateRowGstCents(row),
    0,
  )
  const grandTotalCents = totalCents + gstCents

  return (
    <main className="min-h-screen bg-[#f3f6f8] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <form className="mx-auto max-w-[1380px]" onSubmit={saveInvoice}>
        <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0d5d50] text-lg font-bold text-white shadow-sm">
              AR
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-950">ARInfotek</p>
              <p className="text-xs font-medium text-slate-500">Billing workspace</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Today</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-700">{formattedDate}</p>
            </div>
            <span className="hidden h-9 w-px bg-slate-200 sm:block" />
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
              Draft
            </span>
          </div>
        </header>

        {saveError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
            {saveError}
          </p>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-5 border-b border-slate-200 px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0d5d50]">Sales invoice</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">#{invoiceNumber}</h1>
                <span className="text-sm font-medium text-slate-400">{formattedTime}</span>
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
            <table className="w-full min-w-[1180px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-[#fafbfc] text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  <th className="w-[21%] px-5 py-4">Item Name</th>
                  <th className="w-[12%] px-4 py-4">Item Code</th>
                  <th className="w-[11%] px-4 py-4 text-right">Unit Price</th>
                  <th className="w-[9%] px-4 py-4 text-right">Quantity</th>
                  <th className="w-[10%] px-4 py-4 text-right">GST Rate</th>
                  <th className="w-[12%] px-4 py-4 text-right">Amount</th>
                  <th className="w-[12%] px-4 py-4 text-right">GST Amount</th>
                  <th className="w-[13%] px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id} className="border-b border-slate-100 text-sm text-slate-700">
                    <td className="px-5 py-4">
                      <input
                        type="text"
                        value={row.itemName}
                        onChange={(event) => {
                          updateRow(row.id, 'itemName', event.target.value)
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        required
                        placeholder="Enter item name"
                        aria-label={`Item ${index + 1} name`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="text"
                        value={row.itemCode}
                        onChange={(event) => {
                          updateRow(row.id, 'itemCode', event.target.value)
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        required
                        placeholder="Code"
                        aria-label={`Item ${index + 1} code`}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none transition placeholder:text-slate-400 focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        max="9999999999.99"
                        step="0.01"
                        value={row.unitPrice}
                        onChange={(event) => {
                          updateRow(row.id, 'unitPrice', event.target.value)
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        required
                        placeholder="0.00"
                        aria-label={`Item ${index + 1} unit price`}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-right outline-none transition placeholder:text-slate-400 focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        max="2147483647"
                        step="1"
                        value={row.quantity}
                        onChange={(event) => {
                          updateRow(row.id, 'quantity', event.target.value)
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        required
                        placeholder="0"
                        aria-label={`Item ${index + 1} quantity`}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-right outline-none transition placeholder:text-slate-400 focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={row.gstRate}
                        onChange={(event) => {
                          updateRow(row.id, 'gstRate', event.target.value)
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        required
                        placeholder="0"
                        aria-label={`Item ${index + 1} GST rate`}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-right outline-none transition placeholder:text-slate-400 focus:border-[#0d5d50] focus:ring-2 focus:ring-[#0d5d50]/10"
                      />
                    </td>
                    <td className="px-4 py-4 text-right font-bold tabular-nums text-slate-950">
                      ₹{(calculateRowTotalCents(row) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold tabular-nums text-slate-700">
                      ₹{(calculateRowGstCents(row) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          id={index === 0 ? 'add-row-button' : undefined}
                          type="button"
                          onClick={() => {
                            addRow()
                            markUnsaved()
                          }}
                          disabled={isSaving}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d5d50]/20 bg-[#edf7f4] text-xl font-medium text-[#0d5d50] transition hover:border-[#0d5d50]/40 hover:bg-[#dcefe9]"
                          aria-label="Add row"
                          title="Add row"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeRow(row.id)
                            markUnsaved()
                          }}
                          disabled={rows.length === 1 || isSaving}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-xl font-medium text-red-600 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Remove row"
                          title="Remove row"
                        >
                          −
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col border-t border-slate-200 bg-[#fafbfc] lg:flex-row lg:justify-between">
            <div className="flex items-center gap-2 px-5 py-4 text-xs font-medium text-slate-500 lg:px-7">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {rows.length} {rows.length === 1 ? 'item' : 'items'} added
            </div>
            <div className="w-full border-t border-slate-200 bg-white p-5 sm:p-7 lg:w-[420px] lg:border-l lg:border-t-0">
              <dl className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <dt className="font-medium text-slate-500">Subtotal</dt>
                  <dd className="font-bold tabular-nums text-slate-900">₹{(totalCents / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <dt className="font-medium text-slate-500">GST</dt>
                  <dd className="font-bold tabular-nums text-slate-900">₹{(gstCents / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                  <dt className="text-sm font-bold uppercase tracking-[0.12em] text-slate-700">Grand Total</dt>
                  <dd className="text-2xl font-bold tabular-nums text-[#0d5d50]">₹{(grandTotalCents / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </form>
    </main>
  )
}

export default App
                                                      
