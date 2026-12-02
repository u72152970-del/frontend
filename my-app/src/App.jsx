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
    <main className="min-h-screen bg-red-100 px-4 py-8 sm:px-6 lg:px-10">
      <form className="mx-auto max-w-6xl" onSubmit={saveInvoice}>
        <header className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">
              ARInfotek Billing
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {formattedDate} | {formattedTime}
            </p>
          </div>
          <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-brand-700">
            Draft invoice
          </span>
        </header>

        <section className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xl font-bold text-slate-900">Invoice</p>
                <p className="mt-1 text-lg font-bold text-slate-900">#{invoiceNumber}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-sm text-slate-600" aria-live="polite">
                  {saveStatus}
                </p>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save invoice'}
                </button>
              </div>
            </div>
          </div>

          {saveError && (
            <p className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700" role="alert">
              {saveError}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-1500">
                <th className="px-5 py-4">Item Name</th>
                <th className="px-5 py-4">Item Code</th>
                <th className="px-5 py-4">Unit Price</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">GST Rate (%)</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">GST Amount</th>
                <th className="px-5 py-4">Actions</th>
              
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 text-sm text-slate-700"
                >
                  <td className="px-5 py-5">
                    <input
                      type="text"
                      value={row.itemName}
                      onChange={(event) => {
                        updateRow(row.id, 'itemName', event.target.value)
                        markUnsaved()
                      }}
                      disabled={isSaving}
                      required
                      aria-label="Item name"
                      className="w-full rounded-md border border-slate-1000 px-3 py-2 font-semibold text-slate-900 outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="px-5 py-5">
                    <input
                      type="text"
                      value={row.itemCode}
                      onChange={(event) => {
                        updateRow(row.id, 'itemCode', event.target.value)
                        markUnsaved()
                      }}
                      disabled={isSaving}
                      required
                      aria-label="Item code"
                      className="w-full rounded-md border border-slate-1000 px-3 py-2 outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="px-5 py-5 text-right">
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
                      aria-label="Unit price"
                      className="w-full rounded-md border border-slate-1000 px-3 py-2 text-right outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="px-5 py-5 text-right">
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
                      aria-label="Quantity"
                      className="w-full rounded-md border border-slate-1000 px-3 py-2 text-right outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="px-5 py-5 text-right">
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
                      aria-label="GST rate"
                      className="w-full rounded-md border border-slate-1000 px-3 py-2 text-right outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="px-5 py-5 text-right font-semibold text-slate-950">
                    ₹{(calculateRowTotalCents(row) / 100).toFixed(2)}
                  </td>
                  <td className="px-5 py-5 text-right font-semibold text-slate-950">
                    ₹{(calculateRowGstCents(row) / 100).toFixed(2)}
                  </td>
                  <td className="px-5 py-5">
                    <div className="flex justify-center gap-2">
                      <button
                        id="add-row-button"
                        type="button"
                        onClick={() => {
                          addRow()
                          markUnsaved()
                        }}
                        disabled={isSaving}
                        className="flex h-8 w-8 items-center justify-center box-full bg-blue-100 text-lg font-bold text-emerald-1000 transition hover:bg-emerald-1000"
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
                        className="flex h-8 w-8 items-center justify-center box-full bg-red-100 text-lg font-bold text-red-700 transition hover:bg-red-200"
                        aria-label="Remove row"
                        title="Remove row"
                      >
                        -
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-brand-50 text-slate-950">
                <td colSpan="7" className="px-5 py-5 text-right text-sm font-bold uppercase tracking-wider">
                  Subtotal
                </td>
                <td className="px-5 py-5 text-right text-xl font-bold">
                  ₹{(totalCents / 100).toFixed(2)}
                </td>
              </tr>
              <tr className="border-t border-slate-100 bg-white text-slate-950">
                <td colSpan="7" className="px-5 py-3 text-right text-sm font-bold uppercase tracking-wider">
                  GST
                </td>
                <td className="px-5 py-3 text-right text-lg font-bold">
                  ₹{(gstCents / 100).toFixed(2)}
                </td>
              </tr>
              <tr className="border-t border-slate-200 bg-brand-50 text-slate-950">
                <td colSpan="7" className="px-5 py-5 text-right text-sm font-bold uppercase tracking-wider">
                  Grand Total
                </td>
                <td className="px-5 py-5 text-right text-xl font-bold">
                  ₹{(grandTotalCents / 100).toFixed(2)}
                </td>
              </tr>
            </tfoot>
            </table>
          </div>
        </section>
      </form>
    </main>
  )
}

export default App
                                                      
