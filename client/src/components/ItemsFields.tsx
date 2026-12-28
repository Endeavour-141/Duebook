import { money } from "@/lib/invoices"

export type ItemInput = { description: string; quantity: string; price: string }

export const emptyItem: ItemInput = { description: "", quantity: "1", price: "" }

export const inputStyle = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2"

// turns what was typed into numbers, with money in pence
export function cleanItems(items: ItemInput[]) {
  return items.map((item) => ({
    description: item.description,
    quantity: Number(item.quantity),
    unitPrice: Math.round(Number(item.price) * 100),
  }))
}

export function itemsTotal(items: ItemInput[]) {
  return cleanItems(items).reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
}

export default function ItemsFields({ items, onChange }: { items: ItemInput[]; onChange: (items: ItemInput[]) => void }) {
  function updateItem(index: number, field: keyof ItemInput, value: string) {
    onChange(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  return (
    <>
      <h2 className="w-full text-xl font-bold font-heading">Items</h2>

      {items.map((item, index) => (
        <div key={index} className="flex w-full flex-wrap gap-3">
          <label className="flex flex-1 flex-col gap-2">
            <span className="text-sm">Description</span>
            <input required value={item.description} onChange={(e) => updateItem(index, "description", e.target.value)} className={inputStyle} />
          </label>
          <label className="flex w-24 flex-col gap-2">
            <span className="text-sm">Quantity</span>
            <input required type="number" min="1" step="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", e.target.value)} className={inputStyle} />
          </label>
          <label className="flex w-32 flex-col gap-2">
            <span className="text-sm">Price (£)</span>
            <input required type="number" min="0" step="0.01" value={item.price} onChange={(e) => updateItem(index, "price", e.target.value)} className={inputStyle} />
          </label>
          {items.length > 1 && (
            <button
              type="button"
              aria-label={`Remove item ${index + 1}`}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              className="self-end rounded-lg border border-slate-300 px-3 py-2"
            >
              ×
            </button>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, emptyItem])}
        className="rounded-lg border border-dashed border-[#0f6b4f] px-4 py-2 font-semibold text-[#0f6b4f]"
      >
        Add item
      </button>

      <div className="flex w-full justify-between border-t border-slate-200 pt-4 text-2xl font-bold font-heading">
        <span>Total</span>
        <span>{money(itemsTotal(items))}</span>
      </div>
    </>
  )
}
