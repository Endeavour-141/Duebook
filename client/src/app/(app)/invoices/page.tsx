"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Invoice, badgeColors, formatDate, getStatus, money } from "@/lib/invoices"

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
  async function copyLink(id: string) {
    setMessage("")

    try {
      const res = await fetch(`/api/invoices/${id}/share`, { method: "POST" })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error)
        return
      }

      const link = `${window.location.origin}/invoice/${data.token}`
      try {
        await navigator.clipboard.writeText(link)
        setMessage("Link copied")
      } catch {
        setMessage(link)
      }
    } catch {
      setMessage("Could not reach the server")
    }
  }

  return (
    <main className="stagger p-4 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-heading">Invoices</h1>
        <Link href="/invoices/new" className="rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white">New invoice</Link>
      </header>
      {message && <p role="status" className="mt-4 break-all">{message}</p>}
      <div className="relative mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-6">
  <table className="w-full whitespace-nowrap text-left [&_td:not(:last-child)]:pr-5 [&_th:not(:last-child)]:pr-5">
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
          <td className="py-4">{formatDate(invoice.dueDate)}</td>
          <td className="py-4">
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeColors[getStatus(invoice)]}`}>
                {getStatus(invoice)}
            </span>
          </td>
          <td className="py-4 text-right">{money(invoice.total)}</td>
          <td className="py-4 pl-4 text-right whitespace-nowrap">
  {invoice.status !== "draft" && (
    <button type="button" onClick={() => copyLink(invoice._id)} className="mr-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">
      Copy link
    </button>
  )}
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