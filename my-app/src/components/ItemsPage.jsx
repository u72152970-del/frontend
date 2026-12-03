import { money } from '../utils/invoice.js'

function ItemsPage({ items, itemName, itemPrice, onItemNameChange, onItemPriceChange, onAddItem, onRemoveItem }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h1 className="text-2xl font-bold text-slate-950">Items</h1>
      <p className="mt-1 text-sm text-slate-500">Add and manage your products or services.</p>
      <form onSubmit={onAddItem} className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={itemName}
          onChange={onItemNameChange}
          required
          placeholder="Item name"
          aria-label="Item name"
          className="rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#0d5d50]"
        />
        <input
          type="number"
          min="0"
          step="0.01"
          value={itemPrice}
          onChange={onItemPriceChange}
          required
          placeholder="Price (₹)"
          aria-label="Item price"
          className="rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#0d5d50]"
        />
        <button type="submit" className="rounded-lg bg-[#0d5d50] px-5 py-2.5 font-bold text-white">
          Add item
        </button>
      </form>
      <div className="mt-6 divide-y divide-slate-100">
        {items.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">No items added yet.</p>
        ) : items.map((item) => (
          <div key={item.id} className="flex items-center justify-between py-3">
            <p className="font-semibold text-slate-900">{item.name}</p>
            <div className="flex items-center gap-4">
              <span className="font-semibold text-slate-700">₹{money(Math.round(item.price * 100))}</span>
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                className="text-sm font-semibold text-red-600"
                aria-label={`Remove ${item.name}`}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ItemsPage
