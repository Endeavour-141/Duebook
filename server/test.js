const url = "http://localhost:4000/api";
const json = { "Content-Type": "application/json" };

const login = await fetch(`${url}/auth/login`, {
  method: "POST",
  headers: json,
  body: JSON.stringify({ email: "test@example.com", password: "testpass123" }),
});
const headers = { ...json, Cookie: login.headers.get("set-cookie") };

const all = await (await fetch(`${url}/invoices`, { headers })).json();

const res = await fetch(`${url}/invoices/${all[0]._id}/status`, {
  method: "PATCH",
  headers,
  body: JSON.stringify({ status: "sent" }),
});
console.log(res.status, await res.json());