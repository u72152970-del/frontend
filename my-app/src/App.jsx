import { useEffect, useState } from 'react'
import AppHeader from './components/AppHeader.jsx'
import CustomersPage from './components/CustomersPage.jsx'
import HomePage from './components/HomePage.jsx'
import InvoicePage from './components/InvoicePage.jsx'
import ItemsPage from './components/ItemsPage.jsx'
import {
  createEmptyRow,
  discountCents,
  gstCents,
  invoiceNumber,
  maxAmountCents,
  rowTotalCents,
  taxableCents,
} from './utils/invoice.js'

function App() {
  const [rows, setRows] = useState([createEmptyRow(1)])
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveStatus, setSaveStatus] = useState('Ready to save')
  const [currentDateTime, setCurrentDateTime] = useState(() => new Date())
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeView, setActiveView] = useState('invoices')
  const [customers, setCustomers] = useState([])
  const [items, setItems] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [itemName, setItemName] = useState('')
  const [itemPrice, setItemPrice] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentDateTime(new Date()), 1000)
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

  const markUnsaved = () => {
    setSaveError('')
    setSaveStatus('Unsaved changes')
  }

  const updateRow = (id, field, value) => {
    setRows((currentRows) =>
      currentRows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    )
  }

  const addRow = () => {
    setRows((currentRows) => [
      ...currentRows,
      createEmptyRow(Math.max(...currentRows.map((row) => row.id)) + 1),
    ])
  }

  const removeRow = (id) => {
    setRows((currentRows) => currentRows.filter((row) => row.id !== id))
  }

  const subtotalCents = rows.reduce((sum, row) => sum + rowTotalCents(row), 0)
  const discountTotalCents = rows.reduce((sum, row) => sum + discountCents(row), 0)
  const taxableTotalCents = rows.reduce((sum, row) => sum + taxableCents(row), 0)
  const gstTotalCents = rows.reduce((sum, row) => sum + gstCents(row), 0)
  const grandTotalCents = taxableTotalCents + gstTotalCents

  const saveInvoice = async (event) => {
    event.preventDefault()
    setSaveError('')

    const invalidDiscount = rows.some((row) => {
      const amount = Number(row.discountAmount)
      const discount = discountCents(row)
      return !Number.isSafeInteger(discount) ||
        discount < 0 ||
        discount > rowTotalCents(row) ||
        !Number.isFinite(amount)
    })
    if (invalidDiscount) {
      setSaveError('Discount must be a valid amount no greater than the line total.')
      return
    }

    const lineTotals = rows.map(taxableCents)
    const invalidRange =
      lineTotals.some((total) => !Number.isSafeInteger(total) || total > maxAmountCents) ||
      !Number.isSafeInteger(taxableTotalCents) ||
      taxableTotalCents > maxAmountCents ||
      rows.some((row) => Number(row.gstRate) < 0 || Number(row.gstRate) > 100) ||
      !Number.isSafeInteger(grandTotalCents) ||
      grandTotalCents > maxAmountCents

    if (invalidRange) {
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
          subtotalAmount: taxableTotalCents / 100,
          gstAmount: gstTotalCents / 100,
          totalAmount: grandTotalCents / 100,
          items: rows.map((row, index) => ({
            lineNumber: index + 1,
            itemName: row.itemName.trim(),
            itemCode: row.itemCode.trim(),
            unitPrice: Number(row.unitPrice),
            quantity: Number(row.quantity),
            discountAmount: discountCents(row) / 100,
            lineTotal: taxableCents(row) / 100,
            gstRate: Number(row.gstRate),
            gstAmount: gstCents(row) / 100,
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

  const selectView = (view) => {
    setActiveView(view)
    setIsMenuOpen(false)
  }

  const addCustomer = (event) => {
    event.preventDefault()
    setCustomers((current) => [
      ...current,
      { id: Date.now(), name: customerName.trim(), phone: customerPhone.trim() },
    ])
    setCustomerName('')
    setCustomerPhone('')
  }

  const addItem = (event) => {
    event.preventDefault()
    setItems((current) => [
      ...current,
      { id: Date.now(), name: itemName.trim(), price: Number(itemPrice) },
    ])
    setItemName('')
    setItemPrice('')
  }

  const handleRowChange = (id, field, value) => {
    updateRow(id, field, value)
    markUnsaved()
  }

  const handleAddRow = () => {
    addRow()
    markUnsaved()
  }

  const handleRemoveRow = (id) => {
    removeRow(id)
    markUnsaved()
  }

  return (
    <main className="min-h-screen bg-[#f3f6f8] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px]">
        <AppHeader
          activeView={activeView}
          formattedDate={formattedDate}
          isMenuOpen={isMenuOpen}
          onSelectView={selectView}
          onToggleMenu={() => setIsMenuOpen((current) => !current)}
        />
        {activeView === 'home' ? (
          <HomePage />
        ) : activeView === 'invoices' ? (
          <InvoicePage
            rows={rows}
            isSaving={isSaving}
            saveError={saveError}
            saveStatus={saveStatus}
            formattedTime={formattedTime}
            subtotalCents={subtotalCents}
            discountTotalCents={discountTotalCents}
            taxableTotalCents={taxableTotalCents}
            gstTotalCents={gstTotalCents}
            grandTotalCents={grandTotalCents}
            onSaveInvoice={saveInvoice}
            onRowChange={handleRowChange}
            onAddRow={handleAddRow}
            onRemoveRow={handleRemoveRow}
          />
        ) : activeView === 'customers' ? (
          <CustomersPage
            customers={customers}
            customerName={customerName}
            customerPhone={customerPhone}
            onCustomerNameChange={(event) => setCustomerName(event.target.value)}
            onCustomerPhoneChange={(event) => setCustomerPhone(event.target.value.replace(/\D/g, ''))}
            onAddCustomer={addCustomer}
            onRemoveCustomer={(id) => setCustomers((current) => current.filter((entry) => entry.id !== id))}
          />
        ) : (
          <ItemsPage
            items={items}
            itemName={itemName}
            itemPrice={itemPrice}
            onItemNameChange={(event) => setItemName(event.target.value)}
            onItemPriceChange={(event) => setItemPrice(event.target.value)}
            onAddItem={addItem}
            onRemoveItem={(id) => setItems((current) => current.filter((entry) => entry.id !== id))}
          />
        )}
      </div>
    </main>
  )
}

export default App
