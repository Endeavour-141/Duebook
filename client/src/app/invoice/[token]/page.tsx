import { Suspense } from "react"
import PublicInvoice from "./PublicInvoice"

export default function PublicInvoicePage() {
  return (
    <Suspense fallback={<p className="p-10">Loading…</p>}>
      <PublicInvoice />
    </Suspense>
  )
}
