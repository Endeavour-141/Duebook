import Link from "next/link"

const features = [
  { title: "Invoices in a minute", text: "Add your items and the total is worked out for you." },
  { title: "Know who owes you", text: "See what is unpaid and what is overdue on one screen." },
  { title: "Share a link", text: "Send your client a link they can open and print." },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <div aria-hidden="true" className="curtain">
        <span className="text-5xl font-bold font-heading text-white">Duebook</span>
      </div>
      <header className="flex items-center justify-between bg-[#10261e] px-6 py-4 text-white md:px-14">
        <span className="text-2xl font-bold font-heading">Duebook</span>
        <Link href="/login" className="rounded-lg px-3 py-2">Log in</Link>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="stagger [--start:1s] flex flex-col items-center gap-5 bg-[#10261e] px-6 py-16 text-center text-white md:py-24">
          <h1 className="max-w-3xl text-4xl font-bold font-heading md:text-6xl">Know who owes you, and since when.</h1>
          <p className="max-w-xl text-lg text-slate-300">Clients and invoices for freelancers.</p>
          <Link href="/signup" className="rounded-lg bg-white px-6 py-3 text-lg font-semibold text-[#10261e]">
            Create free account
          </Link>
          <Link href="/create" className="underline underline-offset-4">
            Or make an invoice without an account
          </Link>
        </section>

        <section className="stagger [--start:1.4s] mx-auto grid w-full max-w-5xl gap-4 p-6 md:grid-cols-3 md:py-12">
          {features.map((feature) => (
            <div key={feature.title} className="lift rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold font-heading">{feature.title}</h2>
              <p className="mt-2 text-slate-600">{feature.text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
