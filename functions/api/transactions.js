// Cloudflare Pages Function — Shared Budget API (backed by Cloudflare D1 binding: DB, protected by Admin Auth)
import { getConfiguredUsers, requireAuth } from "./pos/_auth.js";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

async function guardAdmin(request, env) {
  // Enforce Admin auth whenever POS_ADMIN_PASSWORD / POS_USERS_JSON is configured in Cloudflare
  const users = getConfiguredUsers(env);
  if (Object.keys(users).length > 0) {
    const auth = await requireAuth(request, env, "admin");
    if (auth.error) return auth.error;
  }
  return null;
}

export async function onRequestGet({ request, env }) {
  const denied = await guardAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  const { results } = await env.DB.prepare(
    "SELECT id, type, amount, description, category, person, date FROM transactions ORDER BY date DESC, created_at DESC"
  ).all();
  return new Response(JSON.stringify(results || []), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const denied = await guardAdmin(request, env);
  if (denied) return denied;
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
  const denied = await guardAdmin(request, env);
  if (denied) return denied;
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
