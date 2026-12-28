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
    <nav className="flex flex-row flex-wrap gap-1 bg-[#10261e] p-3 text-sm md:w-56 md:flex-col md:flex-nowrap md:gap-2 md:p-4 md:text-base">
      <p className="w-full px-3 py-1 md:py-4 text-2xl font-bold text-white font-heading">Duebook</p>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`rounded-lg px-2.5 py-3 md:p-3 hover:bg-[#1f4a3a] ${pathname.startsWith(link.href) ? "bg-[#1f4a3a] font-semibold text-white" : "text-[#b9d0c6]"}`}
        >
          {link.label}
        </Link>
      ))}
      <button type="button" onClick={logOut} className="rounded-lg px-2.5 py-3 md:p-3 text-left text-[#b9d0c6] hover:bg-[#1f4a3a]">
        Log out
      </button>
    </nav>
  )
}
