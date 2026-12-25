const url = "http://localhost:4000/api";
const json = { "Content-Type": "application/json" };

async function loginAs(email) {
  const body = JSON.stringify({ name: "Tester", email, password: "testpass123" });
  await fetch(`${url}/auth/signup`, { method: "POST", headers: json, body });
  const res = await fetch(`${url}/auth/login`, { method: "POST", headers: json, body });
  return res.headers.get("set-cookie");
}

const first = await loginAs("test@example.com");
const second = await loginAs("second@example.com");

// the first user creates a client
const created = await fetch(`${url}/clients`, {
  method: "POST",
  headers: { ...json, Cookie: first },
  body: JSON.stringify({ name: "Private Client", email: "private@example.com" }),
});
const client = await created.json();

// both users try to open it
const mine = await fetch(`${url}/clients/${client._id}`, { headers: { Cookie: first } });
const theirs = await fetch(`${url}/clients/${client._id}`, { headers: { Cookie: second } });

console.log("Owner:", mine.status);
console.log("Stranger:", theirs.status);