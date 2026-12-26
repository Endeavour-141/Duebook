export type Invoice = {
  _id: string
  number: string
  clientId: { _id: string; name: string } | null
  dueDate: string
  status: "draft" | "sent" | "paid"
  total: number
}

export const badgeColors: Record<string, string> = {
  draft: "bg-slate-200 text-slate-700",
  sent: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-orange-100 text-orange-800",
}

export function getStatus(invoice: Invoice) {
  const today = new Date().toISOString().slice(0, 10)
  const isLate = invoice.status === "sent" && invoice.dueDate.slice(0, 10) < today
  return isLate ? "overdue" : invoice.status
}

export function money(pence: number) {
  return `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function addUp(invoices: Invoice[]) {
  return invoices.reduce((sum, invoice) => sum + invoice.total, 0)
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}