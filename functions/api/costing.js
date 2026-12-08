// Cloudflare Pages Function — Drink Costing & Ingredients API (backed by Cloudflare D1 binding: DB)
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

async function ensureTable(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS costing_state (key TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  ).run();
}

export async function onRequestGet({ env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureTable(env.DB);
  const row = await env.DB.prepare("SELECT payload, updated_at FROM costing_state WHERE key = 'main'").first();
  if (!row) {
    return new Response(JSON.stringify({ empty: true }), { status: 200, headers: JSON_HEADERS });
  }
  return new Response(row.payload, { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPut({ request, env }) {
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureTable(env.DB);
  const body = await request.json();
  if (!body || !Array.isArray(body.ingredients) || !Array.isArray(body.recipes)) {
    return new Response(JSON.stringify({ error: "Invalid costing payload" }), { status: 400, headers: JSON_HEADERS });
  }
  const cleanPayload = JSON.stringify({
    defaultOverhead: Math.max(0, Math.round(Number(body.defaultOverhead) || 0)),
    ingredients: body.ingredients,
    recipes: body.recipes,
  });
  await env.DB.prepare(
    "INSERT INTO costing_state (key, payload, updated_at) VALUES ('main', ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP"
  ).bind(cleanPayload).run();

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
