"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Invoice, addUp, badgeColors, formatDate, getStatus, money } from "@/lib/invoices"

export default function DashboardPage() {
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

  const owed = invoices.filter((i) => i.status === "sent")
  const overdue = owed.filter((i) => getStatus(i) === "overdue")
  const paid = invoices.filter((i) => i.status === "paid")
  const attention = [...owed].sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  return (
    <main className="stagger flex flex-col gap-6 p-4 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-heading">Dashboard</h1>
        <Link href="/invoices/new" className="rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white">New invoice</Link>
      </header>

      {message && <p role="alert">{message}</p>}

      <section className="stagger flex flex-wrap gap-4">
        <div className="lift flex-1 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-slate-600">You are owed</p>
          <p className="mt-2 text-4xl font-bold font-heading">{money(addUp(owed))}</p>
        </div>
        <div className="lift flex-1 rounded-xl border border-orange-200 bg-orange-50 p-6 text-orange-800">
          <p>Overdue</p>
          <p className="mt-2 text-4xl font-bold font-heading">{money(addUp(overdue))}</p>
        </div>
        <div className="lift flex-1 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-slate-600">Paid</p>
          <p className="mt-2 text-4xl font-bold font-heading text-[#0f6b4f]">{money(addUp(paid))}</p>
        </div>
      </section>

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold font-heading">Needs your attention</h2>
        {attention.length === 0 ? (
          <p className="text-slate-500">Nothing is waiting to be paid.</p>
        ) : (
          <table className="w-full whitespace-nowrap text-left [&_td:not(:last-child)]:pr-5 [&_th:not(:last-child)]:pr-5">
            <thead>
              <tr className="text-sm text-slate-500">
                <th className="pb-3">Invoice</th>
                <th className="pb-3">Client</th>
                <th className="pb-3">Due</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {attention.map((invoice) => (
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  )
}