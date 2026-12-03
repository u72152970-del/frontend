function CustomersPage({
  customers,
  customerName,
  customerPhone,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onAddCustomer,
  onRemoveCustomer,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h1 className="text-2xl font-bold text-slate-950">Customers</h1>
      <p className="mt-1 text-sm text-slate-500">Add and manage your customers.</p>
      <form onSubmit={onAddCustomer} className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={customerName}
          onChange={onCustomerNameChange}
          required
          placeholder="Customer name"
          aria-label="Customer name"
          className="rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#0d5d50]"
        />
        <input
          type="tel"
          value={customerPhone}
          onChange={onCustomerPhoneChange}
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="Phone number"
          aria-label="Phone number"
          className="rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#0d5d50]"
        />
        <button type="submit" className="rounded-lg bg-[#0d5d50] px-5 py-2.5 font-bold text-white">
          Add customer
        </button>
      </form>
      <div className="mt-6 divide-y divide-slate-100">
        {customers.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">No customers added yet.</p>
        ) : customers.map((customer) => (
          <div key={customer.id} className="flex items-center justify-between py-3">
            <div>
              <p className="font-semibold text-slate-900">{customer.name}</p>
              <p className="text-sm text-slate-500">{customer.phone || 'No phone number provided'}</p>
            </div>
            <button
              type="button"
              onClick={() => onRemoveCustomer(customer.id)}
              className="text-sm font-semibold text-red-600"
              aria-label={`Remove ${customer.name}`}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

export default CustomersPage
