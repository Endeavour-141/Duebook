"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { formatDate, money } from "@/lib/invoices"

type Invoice = {
  number: string
  dueDate: string
  status: "sent" | "paid"
  items: { description: string; quantity: number; unitPrice: number }[]
  total: number
  from: string
  client: { name: string; email: string } | null
}

export default function PublicInvoice() {
  const { token } = useParams<{ token: string }>()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [message, setMessage] = useState("Loading…")

  useEffect(() => {
    async function loadInvoice() {
      try {
        const res = await fetch(`/api/public/invoices/${encodeURIComponent(token)}`)
        if (!res.ok) {
          setMessage("This invoice could not be found.")
          return
        }
        setInvoice(await res.json())
      } catch {
        setMessage("Could not reach the server.")
      }
    }
    loadInvoice()
  }, [token])

  if (!invoice) return <p className="p-10">{message}</p>

  return (
    <main className="px-4 py-12">
      <article className="mx-auto flex max-w-3xl flex-col gap-8 rounded-xl border border-t-8 border-slate-200 border-t-[#10261e] bg-white p-8">
        <header className="flex flex-wrap justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-heading">Invoice {invoice.number}</h1>
            <p className="mt-2 text-slate-600">From {invoice.from}</p>
          </div>
          <p className="text-3xl font-bold font-heading">{money(invoice.total)}</p>
        </header>

        <div className="flex flex-wrap gap-12">
          <div>
            <p className="text-slate-600">Billed to</p>
            <p className="font-semibold">{invoice.client?.name}</p>
            <p>{invoice.client?.email}</p>
          </div>
          <div>
            <p className="text-slate-600">Due</p>
            <p className="font-semibold">{formatDate(invoice.dueDate)}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left [&_td:not(:first-child)]:whitespace-nowrap [&_td:not(:first-child)]:pl-3 [&_th:not(:first-child)]:pl-3">
            <thead>
              <tr className="text-sm text-slate-500">
                <th className="pb-3">Item</th>
                <th className="pb-3 text-right">Qty</th>
                <th className="pb-3 text-right">Price</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index} className="border-t border-slate-200">
                  <td className="py-4">{item.description}</td>
                  <td className="py-4 text-right">{item.quantity}</td>
                  <td className="py-4 text-right">{money(item.unitPrice)}</td>
                  <td className="py-4 text-right">{money(item.quantity * item.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between border-t-2 border-slate-900 pt-4 text-2xl font-bold font-heading">
          <span>{invoice.status === "paid" ? "Paid" : "Amount due"}</span>
          <span>{money(invoice.total)}</span>
        </div>

        <button type="button" onClick={() => window.print()} className="self-end rounded-lg border border-slate-300 px-4 py-2 print:hidden">
          Print
        </button>
      </article>
    </main>
  )
}
