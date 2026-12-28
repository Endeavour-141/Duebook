"use client"
import { SyntheticEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import ItemsFields, { cleanItems, emptyItem, inputStyle } from "@/components/ItemsFields"

type Client = { _id: string; name: string }

export default function NewInvoicePage() {
  const [clients, setClients] = useState<Client[]>([])
  const [clientId, setClientId] = useState("")
  const [newName, setNewName] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [saving, setSaving] = useState(false)
  const [number, setNumber] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [items, setItems] = useState([emptyItem])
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

        const list: Client[] = await res.json()
        setClients(list)
        if (list.length === 0) setClientId("new")
      } catch {
        setMessage("Could not reach the server")
      }
    }

    loadClients()
  }, [router])

  // adds the client typed into this form, and returns its id
  async function addClient() {
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, email: newEmail }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error)
      return null
    }
    // remember it, so trying again does not add the same client twice
    setClients((list) => [...list, data])
    setClientId(data._id)
    return data._id as string
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    e.preventDefault()
    const isDraft = (e.nativeEvent.submitter as HTMLButtonElement | null)?.value === "draft"
    setMessage("")
    setSaving(true)

    try {
      const id = clientId === "new" ? await addClient() : clientId
      if (id === null) return

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: id, number, dueDate, items: cleanItems(items) }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error)
        return
      }

      // "Create invoice" finishes it, so it can be shared. A draft stays editable later.
      if (!isDraft) {
        await fetch(`/api/invoices/${data._id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "sent" }),
        })
      }

      router.push("/invoices")
    } catch {
      setMessage("Could not reach the server")
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="stagger p-4 md:p-10">
      <h1 className="text-3xl font-bold font-heading">New invoice</h1>

      <form onSubmit={handleSubmit} className="mt-6 flex w-full  flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <label className="flex min-w-[220px] flex-[2] flex-col gap-2">
          <span className="text-sm">Client</span>
          <select required value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputStyle}>
            <option value="">Choose a client</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>{client.name}</option>
            ))}
            <option value="new">+ Add a new client</option>
          </select>
        </label>

        {clientId === "new" && (
          <div className="flex w-full flex-wrap gap-4 rounded-lg bg-[#f6f7f5] p-4">
            <label className="flex min-w-[220px] flex-1 flex-col gap-2">
              <span className="text-sm">New client name</span>
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} className={inputStyle} />
            </label>
            <label className="flex min-w-[220px] flex-1 flex-col gap-2">
              <span className="text-sm">New client email</span>
              <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={inputStyle} />
            </label>
          </div>
        )}

        <label className="flex min-w-[140px] flex-1 flex-col gap-2">
          <span className="text-sm">Invoice number</span>
          <input required value={number} onChange={(e) => setNumber(e.target.value)} className={inputStyle} />
        </label>

        <label className="flex flex-1 flex-col gap-2">
          <span className="text-sm">Due date</span>
          <input required type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputStyle} />
        </label>

        <ItemsFields items={items} onChange={setItems} />

        {message && <p role="alert" className="w-full">{message}</p>}

        <div className="flex w-full flex-row-reverse flex-wrap gap-3">
          <button type="submit" disabled={saving} className="rounded-lg bg-[#0f6b4f] px-5 py-3 font-semibold text-white disabled:opacity-60">Create invoice</button>
          <button type="submit" value="draft" disabled={saving} className="rounded-lg border border-slate-300 bg-white px-5 py-3 disabled:opacity-60">Save draft</button>
        </div>
      </form>
    </main>
  )
}