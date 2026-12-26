import Link from "next/link"

export default function Sidebar() {
  return (
    <nav className="flex flex-col gap-2 bg-[#10261e] p-4 md:w-56">
      <p className="px-3 py-4 text-2xl font-bold text-white font-heading">Paidly</p>
      <Link href="/dashboard" className="rounded-lg p-3 text-[#b9d0c6] hover:bg-[#1f4a3a]">Dashboard</Link>
      <Link href="/invoices" className="rounded-lg p-3 text-[#b9d0c6] hover:bg-[#1f4a3a]">Invoices</Link>
      <Link href="/clients" className="rounded-lg p-3 text-[#b9d0c6] hover:bg-[#1f4a3a]">Clients</Link>
    </nav>
  )
}