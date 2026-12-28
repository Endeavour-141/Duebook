// What a visitor without an account has typed. It is kept in their own browser.
import { ItemInput, emptyItem } from "@/components/ItemsFields"

export type GuestInvoice = {
  id: string
  from: string
  clientName: string
  clientEmail: string
  number: string
  dueDate: string
  items: ItemInput[]
}

export type GuestClient = { name: string; email: string }

export type GuestData = {
  form: GuestInvoice
  clients: GuestClient[]
  invoices: GuestInvoice[]
}

const KEY = "paidly-guest"

export function newInvoice(from = "", number = "INV-001"): GuestInvoice {
  return { id: String(Date.now()), from, clientName: "", clientEmail: "", number, dueDate: "", items: [emptyItem] }
}

// INV-001 -> INV-002
export function nextNumber(number: string) {
  return number.replace(/\d+$/, (digits) => String(Number(digits) + 1).padStart(digits.length, "0"))
}

export function loadGuest(): GuestData | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null")
    return data?.form && Array.isArray(data.clients) && Array.isArray(data.invoices) ? data : null
  } catch {
    return null
  }
}

export function saveGuest(data: GuestData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function clearGuest() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}
