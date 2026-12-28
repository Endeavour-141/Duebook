"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import InvoiceSheet, { SheetInvoice } from "@/components/InvoiceSheet"

export default function PublicInvoice() {
  const { token } = useParams<{ token: string }>()
  const [invoice, setInvoice] = useState<SheetInvoice | null>(null)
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
    <main className="stagger px-4 py-12">
      <InvoiceSheet invoice={invoice}>
        <button type="button" onClick={() => window.print()} className="self-end rounded-lg border border-slate-300 px-4 py-2 print:hidden">
          Print
        </button>
      </InvoiceSheet>
    </main>
  )
}
