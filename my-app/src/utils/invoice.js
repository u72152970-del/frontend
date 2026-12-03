export const invoiceNumber = 'ARI-2026-001'
export const maxAmountCents = 999999999999

export const createEmptyRow = (id) => ({
  id,
  itemName: '',
  itemCode: '',
  unitPrice: '',
  quantity: '',
  discountAmount: '',
  gstRate: '',
})

export const rowTotalCents = (row) =>
  Math.round((Number(row.unitPrice) || 0) * (Number(row.quantity) || 0) * 100)

export const discountCents = (row) =>
  Math.round((Number(row.discountAmount) || 0) * 100)

export const taxableCents = (row) => rowTotalCents(row) - discountCents(row)

export const gstCents = (row) => {
  const rateHundredths = Math.round((Number(row.gstRate) || 0) * 100)
  return Math.round((taxableCents(row) * rateHundredths) / 10000)
}

export const money = (cents) =>
  (cents / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
