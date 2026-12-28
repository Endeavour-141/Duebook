"use client"
import Link from "next/link"
import { SyntheticEvent, useEffect, useState } from "react"
import InvoiceSheet from "@/components/InvoiceSheet"
import ItemsFields, { cleanItems, inputStyle, itemsTotal } from "@/components/ItemsFields"
import { GuestData, GuestInvoice, clearGuest, loadGuest, newInvoice, nextNumber, saveGuest } from "@/lib/guest"
import { money } from "@/lib/invoices"

// without an account, everything stays in this browser: nothing is sent to the server
export default function CreatePage() {
  const [data, setData] = useState<GuestData | null>(null)
  const [done, setDone] = useState(false)
  const [saved, setSaved] = useState(true)

  // localStorage only exists in the browser, so read it after the page appears
  useEffect(() => {
    setData(loadGuest() ?? { form: newInvoice(), clients: [], invoices: [] })
  }, [])

  useEffect(() => {
    if (data) setSaved(saveGuest(data))
  }, [data])

  if (!data) return <p className="p-10">Loading…</p>

  const { form, clients, invoices } = data

  function update(changes: Partial<GuestInvoice>) {
    setData({ form: { ...form, ...changes }, clients, invoices })
  }

  // choosing a saved client name fills in their email too
  function updateClientName(clientName: string) {
    const known = clients.find((client) => client.name === clientName)
    update(known ? { clientName, clientEmail: known.email } : { clientName })
  }

  function handleSubmit(e: SyntheticEvent) {
    e.preventDefault()
    const client = { name: form.clientName.trim(), email: form.clientEmail.trim() }
    setData({
      form,
      clients: [...clients.filter((c) => c.name.toLowerCase() !== client.name.toLowerCase()), client],
      invoices: [form, ...invoices.filter((invoice) => invoice.id !== form.id)],
    })
    setDone(true)
  }

  function startNew() {
    const last = invoices[0]
    setData({ form: newInvoice(form.from, last ? nextNumber(last.number) : "INV-001"), clients, invoices })
    setDone(false)
  }

  function open(invoice: GuestInvoice) {
    setData({ form: invoice, clients, invoices })
    setDone(true)
  }

  function remove(id: string) {
    if (!window.confirm("Delete this invoice from this browser?")) return
    setData({ form, clients, invoices: invoices.filter((invoice) => invoice.id !== id) })
  }

  function removeEverything() {
    if (!window.confirm("Delete all invoices and clients saved in this browser?")) return
    clearGuest()
    setData({ form: newInvoice(), clients: [], invoices: [] })
  }

  if (done) {
    return (
      <main className="stagger flex flex-col gap-6 px-4 py-8">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-3 print:hidden">
          <button type="button" onClick={() => window.print()} className="rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white">
            Print or save as PDF
          </button>
          <button type="button" onClick={() => setDone(false)} className="rounded-lg border border-slate-300 bg-white px-5 py-3">
            Edit
          </button>
          <button type="button" onClick={startNew} className="rounded-lg border border-slate-300 bg-white px-5 py-3">
            New invoice
          </button>
          <p className="w-full text-slate-600">
            {saved ? "Saved in this browser only." : "Your browser did not let us save this."} To track who has paid and share links,{" "}
            <Link href="/signup" className="text-[#0f6b4f] underline">create a free account</Link>.
          </p>
        </div>

        <InvoiceSheet
          invoice={{
            number: form.number,
            dueDate: form.dueDate,
            status: "sent",
            from: form.from,
            client: { name: form.clientName, email: form.clientEmail },
            items: cleanItems(form.items),
            total: itemsTotal(form.items),
          }}
        />
      </main>
    )
  }

  return (
    <main className="stagger mx-auto w-full max-w-4xl p-4 md:p-10">
      <Link href="/" className="font-bold font-heading text-[#0f6b4f]">Duebook</Link>
      <h1 className="mt-4 text-3xl font-bold font-heading">Create an invoice</h1>
      <p className="mt-2 text-slate-600">No account needed. Your details are saved in this browser.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex w-full flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <label className="flex w-full flex-col gap-2">
          <span className="text-sm">Your name or business</span>
          <input required value={form.from} onChange={(e) => update({ from: e.target.value })} className={inputStyle} />
        </label>
        <label className="flex min-w-[220px] flex-1 flex-col gap-2">
          <span className="text-sm">Client name</span>
          <input required list="saved-clients" value={form.clientName} onChange={(e) => updateClientName(e.target.value)} className={inputStyle} />
          <datalist id="saved-clients">
            {clients.map((client) => (
              <option key={client.name} value={client.name} />
            ))}
          </datalist>
        </label>
        <label className="flex min-w-[220px] flex-1 flex-col gap-2">
          <span className="text-sm">Client email (optional)</span>
          <input type="email" value={form.clientEmail} onChange={(e) => update({ clientEmail: e.target.value })} className={inputStyle} />
        </label>
        <label className="flex min-w-[140px] flex-1 flex-col gap-2">
          <span className="text-sm">Invoice number</span>
          <input required value={form.number} onChange={(e) => update({ number: e.target.value })} className={inputStyle} />
        </label>
        <label className="flex flex-1 flex-col gap-2">
          <span className="text-sm">Due date</span>
          <input required type="date" value={form.dueDate} onChange={(e) => update({ dueDate: e.target.value })} className={inputStyle} />
        </label>

        <ItemsFields items={form.items} onChange={(items) => update({ items })} />

        <button type="submit" className="ml-auto rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white">Create invoice</button>
      </form>

      {(invoices.length > 0 || clients.length > 0) && (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold font-heading">Saved in this browser</h2>
          <ul className="mt-3">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="flex flex-wrap items-center gap-3 border-t border-slate-200 py-3">
                <span className="flex-1">
                  <strong>{invoice.number}</strong> · {invoice.clientName} · {money(itemsTotal(invoice.items))}
                </span>
                <button type="button" onClick={() => open(invoice)} className="rounded-lg border border-slate-300 px-3 py-1">Open</button>
                <button type="button" onClick={() => remove(invoice.id)} className="rounded-lg border border-slate-300 px-3 py-1">Delete</button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={removeEverything} className="mt-3 text-sm text-slate-600 underline">
            Clear everything saved here
          </button>
        </section>
      )}
    </main>
  )
}
