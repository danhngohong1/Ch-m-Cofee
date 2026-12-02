// Cloudflare Pages Function — Shared Budget API (backed by Cloudflare D1 binding: DB)
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

export async function onRequestGet({ env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  const { results } = await env.DB.prepare(
    "SELECT id, type, amount, description, category, person, date FROM transactions ORDER BY date DESC, created_at DESC"
  ).all();
  return new Response(JSON.stringify(results || []), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  const body = await request.json();
  const id = body.id || `tx-${Date.now()}`;
  const type = body.type === "deposit" ? "deposit" : "expense";
  const amount = Math.round(Number(body.amount) || 0);
  const description = String(body.description || "").trim() || (type === "deposit" ? "Nạp vào quỹ chung" : "Chi tiêu quán");
  const category = type === "expense" ? String(body.category || "Khác") : "Nạp quỹ";
  const person = body.person === "Đức" ? "Đức" : "Nhung";
  const date = String(body.date || new Date().toISOString().slice(0, 10));

  if (amount <= 0) {
    return new Response(JSON.stringify({ error: "Invalid amount" }), { status: 400, headers: JSON_HEADERS });
  }

  await env.DB.prepare(
    "INSERT INTO transactions (id, type, amount, description, category, person, date) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, type, amount, description, category, person, date).run();

  return new Response(JSON.stringify({ id, type, amount, description, category, person, date }), {
    status: 201,
    headers: JSON_HEADERS,
  });
}

export async function onRequestDelete({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return new Response(JSON.stringify({ error: "Missing id" }), { status: 400, headers: JSON_HEADERS });
  }
  await env.DB.prepare("DELETE FROM transactions WHERE id = ?").bind(id).run();
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
