"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/invoices", label: "Invoices" },
  { href: "/clients", label: "Clients" },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function logOut() {
    const res = await fetch("/api/auth/logout", { method: "POST" })
    if (res.ok) router.push("/login")
  }

  return (
    <nav className="flex flex-col gap-2 bg-[#10261e] p-4 md:w-56">
      <p className="px-3 py-4 text-2xl font-bold text-white font-heading">Paidly</p>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`rounded-lg p-3 hover:bg-[#1f4a3a] ${pathname.startsWith(link.href) ? "bg-[#1f4a3a] font-semibold text-white" : "text-[#b9d0c6]"}`}
        >
          {link.label}
        </Link>
      ))}
      <button type="button" onClick={logOut} className="rounded-lg p-3 text-left text-[#b9d0c6] hover:bg-[#1f4a3a]">
        Log out
      </button>
    </nav>
  )
}
