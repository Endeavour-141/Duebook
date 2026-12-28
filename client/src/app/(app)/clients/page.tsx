"use client"
import {useRouter} from "next/navigation"
import { useState, useEffect, SyntheticEvent} from "react"

import { Invoice, addUp, money } from "@/lib/invoices"

type Client = {
    _id: string;
    name: string;
    email: string;
}
export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([])
    const [invoices, setInvoices] = useState<Invoice[]>([])
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [message, setMessage] = useState("")
    const router = useRouter()

    useEffect(() => {
        async function loadClients() { 
            try{
                const res = await fetch("/api/clients")
                if(res.status === 401){
                    router.push("/login")
                    return
                }
                if(!res.ok){
                    setMessage("Failed to load clients.")
                    return
                }
                setClients(await res.json())

                const invoiceRes = await fetch("/api/invoices")
                if(invoiceRes.ok) setInvoices(await invoiceRes.json())
            } catch(error) {
                setMessage("Could not reach the server.")
            }
        }
        loadClients()
    }, [router])

    async function addClient(e: SyntheticEvent) {
        e.preventDefault()
        setMessage("")
        try{
            const res = await fetch("/api/clients", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email })
            })
            if(res.status === 401){
                router.push("/login")
                return
            }
            if(!res.ok){
                setMessage("Failed to add client.")
                return
            }
            const newClient = await res.json()
            setClients([...clients, newClient])
            setName("")
            setEmail("")
        } catch(error) {
            setMessage("Could not reach the server.")
        }
    }

  return (
    <main className="stagger p-4 md:p-10">
      <h1 className="text-3xl font-bold font-heading">Clients</h1>
      <form onSubmit={addClient} className="mt-6 flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <label className="flex flex-1 flex-col gap-2">
            <span className="text-sm">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2" />
        </label>
        <label className="flex flex-1 flex-col gap-2">
            <span className="text-sm">Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2" />
        </label>
        <button type="submit" className="bg-[#0f6b4f] text-white rounded-lg px-5 py-2.5 font-semibold">Add client</button>
    </form>
      {message && <p role="alert" className="mt-4">{message}</p>}
    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-6">
    <table className="w-full whitespace-nowrap text-left [&_td:not(:last-child)]:pr-5 [&_th:not(:last-child)]:pr-5">
        <thead>
        <tr className="text-sm text-slate-500">
            <th className="pb-3">Name</th>
            <th className="pb-3">Email</th>
            <th className="pb-3">Invoices</th>
            <th className="pb-3 text-right">Owes you</th>
        </tr>
        </thead>
        <tbody>
        {clients.map((client) => (
            <tr key={client._id} className="border-t border-slate-200">
            <td className="py-4 font-semibold">{client.name}</td>
            <td className="py-4">{client.email}</td>
            <td className="py-4">{invoices.filter((i) => i.clientId?._id === client._id).length}</td>
            <td className="py-4 text-right">{money(addUp(invoices.filter((i) => i.clientId?._id === client._id && i.status === "sent")))}</td>
            </tr>
        ))}
        </tbody>
    </table>
    </div>
    </main>
  )
}