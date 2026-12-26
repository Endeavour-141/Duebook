"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

type Invoice = {
  _id: string
  number: string
  clientId: { name: string } | null
  dueDate: string
  status: "draft" | "sent" | "paid"
  total: number
}

const badgeColors: Record<string, string> = {
  draft: "bg-slate-200 text-slate-700",
  sent: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-orange-100 text-orange-800",
}

function getStatus(invoice: Invoice) {
  const today = new Date().toISOString().slice(0, 10)
  const isLate = invoice.status === "sent" && invoice.dueDate.slice(0, 10) < today
  return isLate ? "overdue" : invoice.status
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [message, setMessage] = useState("")
  const router = useRouter()

  useEffect(() => {
    async function loadInvoices() {
      try {
        const res = await fetch("/api/invoices")

        if (res.status === 401) {
          router.push("/login")
          return
        }

        if (!res.ok) {
          setMessage("Could not load your invoices")
          return
        }

        setInvoices(await res.json())
      } catch {
        setMessage("Could not reach the server")
      }
    }

    loadInvoices()
  }, [router])

  async function changeStatus(id: string, status: Invoice["status"]) {
  setMessage("")

  try {
    const res = await fetch(`/api/invoices/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })

    if (!res.ok) {
      setMessage("Could not change the status")
      return
    }

    setInvoices(invoices.map((i) => (i._id === id ? { ...i, status } : i)))
  } catch {
    setMessage("Could not reach the server")
  }
}
  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold font-heading">Invoices</h1>
      <p>You have {invoices.length} invoices</p>
      {message && <p role="alert">{message}</p>}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-6">
  <table className="w-full text-left">
    <thead>
      <tr className="text-sm text-slate-500">
        <th className="pb-3">Invoice</th>
        <th className="pb-3">Client</th>
        <th className="pb-3">Due</th>
        <th className="pb-3">Status</th>
        <th className="pb-3 text-right">Amount</th>
        <th className="pb-3"><span className="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      {invoices.map((invoice) => (
        <tr key={invoice._id} className="border-t border-slate-200">
          <td className="py-4 font-semibold">{invoice.number}</td>
          <td className="py-4">{invoice.clientId?.name}</td>
          <td className="py-4">{new Date(invoice.dueDate).toLocaleDateString("en-GB")}</td>
          <td className="py-4">
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeColors[getStatus(invoice)]}`}>
                {getStatus(invoice)}
            </span>
          </td>
          <td className="py-4 text-right">£{(invoice.total / 100).toFixed(2)}</td>
          <td className="py-4 pl-4 text-right">
  {invoice.status !== "paid" && (
    <button
      type="button"
      onClick={() => changeStatus(invoice._id, invoice.status === "draft" ? "sent" : "paid")}
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
    >
      {invoice.status === "draft" ? "Mark sent" : "Mark paid"}
    </button>
  )}
</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </main>
  )
}