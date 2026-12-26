"use client"
import { SyntheticEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

type Client = { _id: string; name: string }

const inputStyle = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2"

export default function NewInvoicePage() {
  const [clients, setClients] = useState<Client[]>([])
  const [clientId, setClientId] = useState("")
  const [number, setNumber] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [items, setItems] = useState([{ description: "", quantity: "1", price: "" }])
  const [message, setMessage] = useState("")
  const router = useRouter()

  useEffect(() => {
    async function loadClients() {
      try {
        const res = await fetch("/api/clients")

        if (res.status === 401) {
          router.push("/login")
          return
        }

        if (!res.ok) {
          setMessage("Could not load your clients")
          return
        }

        setClients(await res.json())
      } catch {
        setMessage("Could not reach the server")
      }
    }

    loadClients()
  }, [router])

  function updateItem(index: number, field: "description" | "quantity" | "price", value: string) {
    setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const cleanItems = items.map((item) => ({
    description: item.description,
    quantity: Number(item.quantity),
    unitPrice: Math.round(Number(item.price) * 100),
  }))

  const total = cleanItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault()
    setMessage("")

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, number, dueDate, items: cleanItems }),
      })

      if (!res.ok) {
        const data = await res.json()
        setMessage(data.error)
        return
      }

      router.push("/invoices")
    } catch {
      setMessage("Could not reach the server")
    }
  }

  return (
    <main className="p-4 md:p-10">
      <h1 className="text-3xl font-bold font-heading">New invoice</h1>

      <form onSubmit={handleSubmit} className="mt-6 flex w-full  flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <label className="flex min-w-[220px] flex-[2] flex-col gap-2">
          <span className="text-sm">Client</span>
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputStyle}>
            <option value="">Choose a client</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>{client.name}</option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[140px] flex-1 flex-col gap-2">
          <span className="text-sm">Invoice number</span>
          <input value={number} onChange={(e) => setNumber(e.target.value)} className={inputStyle} />
        </label>

        <label className="flex flex-1 flex-col gap-2">
          <span className="text-sm">Due date</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputStyle} />
        </label>

        <h2 className="w-full text-xl font-bold font-heading">Items</h2>

        {items.map((item, index) => (
          <div key={index} className="flex w-full flex-wrap gap-3">
            <label className="flex flex-1 flex-col gap-2">
              <span className="text-sm">Description</span>
              <input value={item.description} onChange={(e) => updateItem(index, "description", e.target.value)} className={inputStyle} />
            </label>
            <label className="flex w-24 flex-col gap-2">
              <span className="text-sm">Quantity</span>
              <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", e.target.value)} className={inputStyle} />
            </label>
            <label className="flex w-32 flex-col gap-2">
              <span className="text-sm">Price (£)</span>
              <input type="number" min="0" step="0.01" value={item.price} onChange={(e) => updateItem(index, "price", e.target.value)} className={inputStyle} />
            </label>
            {items.length > 1 && (
              <button
                type="button"
                aria-label={`Remove item ${index + 1}`}
                onClick={() => setItems(items.filter((_, i) => i !== index))}
                className="self-end rounded-lg border border-slate-300 px-3 py-2"
              >
                ×
              </button>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={() => setItems([...items, { description: "", quantity: "1", price: "" }])}
          className="rounded-lg border border-dashed border-[#0f6b4f] px-4 py-2 font-semibold text-[#0f6b4f]"
        >
          Add item
        </button>

        <div className="flex w-full justify-between border-t border-slate-200 pt-4 text-2xl font-bold font-heading">
          <span>Total</span>
          <span>£{(total / 100).toFixed(2)}</span>
        </div>

        {message && <p role="alert" className="w-full">{message}</p>}

        <button type="submit" className="ml-auto rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white">Save draft</button>
      </form>
    </main>
  )
}