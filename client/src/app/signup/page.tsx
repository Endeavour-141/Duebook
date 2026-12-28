"use client"
import Link from "next/link"
import { SyntheticEvent, useState } from "react"
import {useRouter} from "next/navigation"

export default function SignupPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")
    const [name, setName] = useState("")
    const router = useRouter()


    async function handleSubmit(e:SyntheticEvent) {
        e.preventDefault()
        setMessage("")

        try{
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            })

            const data = await res.json()
            if(!res.ok){
                setMessage(data.error || "Something went wrong.")
                return
            }
            router.push("/login")
        } catch (error) {
            setMessage("Could not reach the server.")
        }
    }
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="flex flex-col flex-1 gap-10 bg-[#10261e] text-white p-8 md:p-14">
        <header className="text-2xl font-bold font-heading"><Link href="/">Duebook</Link></header>
        <div className="stagger flex flex-1 flex-col justify-center gap-4">
          <p className="text-4xl md:text-5xl font-bold font-heading">Know who owes you, and since when.</p>
          <p className="text-slate-300 text-lg">Clients and invoices for freelancers.</p>
        </div>
      </div>

      <main className="flex flex-1 justify-center items-center p-6">
        <form className="stagger w-full max-w-sm flex flex-col gap-5" onSubmit={handleSubmit}>
          <h1 className="text-3xl font-bold font-heading">Sign up</h1>
          <label className="flex flex-col gap-2">
            <span className="text-sm">Name</span>
            <input type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-slate-300 bg-white rounded-lg px-3 py-2.5" />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm">Email</span>
            <input type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-slate-300 bg-white rounded-lg px-3 py-2.5" />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm">Password</span>
            <input type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-slate-300 bg-white rounded-lg px-3 py-2.5" />
          </label>
          <button type="submit" className="bg-[#0f6b4f] rounded-lg p-3 text-white font-semibold">Sign up</button>
          {message && <p role="status" className="text-center">{message}</p>}

          <p className="text-center">
            Already have an account? <Link href="/login" className="text-[#0f6b4f]">Log in</Link>
          </p>
        </form>
      </main>
    </div>
  )
}