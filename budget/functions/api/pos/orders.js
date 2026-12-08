// Cloudflare Pages Function — POS Orders API (/api/pos/orders)
import { JSON_HEADERS, requireAuth } from "./_auth.js";

async function ensureOrdersTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_code TEXT NOT NULL,
      items_json TEXT NOT NULL,
      cups_count INTEGER NOT NULL DEFAULT 1,
      total_revenue INTEGER NOT NULL,
      total_cost INTEGER NOT NULL DEFAULT 0,
      profit INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL CHECK (payment_method IN ('vietqr', 'cash')),
      staff TEXT NOT NULL,
      note TEXT DEFAULT '',
      order_date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

async function loadCostMap(db) {
  const map = new Map();
  try {
    const row = await db.prepare("SELECT payload FROM costing_state WHERE key = 'main'").first();
    if (!row || !row.payload) return map;
    const data = JSON.parse(row.payload);
    const ings = Array.isArray(data.ingredients) ? data.ingredients : [];
    const ingMap = new Map(ings.map((i) => [i.id, i]));
    const recipes = Array.isArray(data.recipes) ? data.recipes : [];
    for (const r of recipes) {
      let ingCost = 0;
      for (const it of r.items || []) {
        const ing = ingMap.get(it.ingId);
        if (ing && Number(ing.qty) > 0) {
          ingCost += ((Number(ing.buyPrice) || 0) / Number(ing.qty)) * (Number(it.qty) || 0);
        }
      }
      const total = Math.round(ingCost + (Number(r.overhead) || 0));
      map.set(r.id, total);
    }
  } catch (_) {}
  return map;
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureOrdersTable(env.DB);
  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  let results;
  if (date) {
    ({ results } = await env.DB.prepare(
      "SELECT id, order_code, items_json, cups_count, total_revenue, total_cost, profit, payment_method, staff, note, order_date, created_at FROM orders WHERE order_date = ? ORDER BY created_at DESC"
    ).bind(date).all());
  } else {
    ({ results } = await env.DB.prepare(
      "SELECT id, order_code, items_json, cups_count, total_revenue, total_cost, profit, payment_method, staff, note, order_date, created_at FROM orders ORDER BY order_date DESC, created_at DESC LIMIT 200"
    ).all());
  }
  const isAdmin = auth.session.role === "admin";
  const rows = (results || []).map((r) => {
    let items = [];
    try { items = JSON.parse(r.items_json || "[]"); } catch (_) {}
    const out = {
      id: r.id,
      orderCode: r.order_code,
      items: isAdmin ? items : items.map(({ id, name, qty, unitPrice, note }) => ({ id, name, qty, unitPrice, note })),
      cupsCount: r.cups_count,
      totalRevenue: r.total_revenue,
      paymentMethod: r.payment_method,
      staff: r.staff,
      note: r.note || "",
      orderDate: r.order_date,
      createdAt: r.created_at,
    };
    if (isAdmin) {
      out.totalCost = r.total_cost;
      out.profit = r.profit;
    }
    return out;
  });
  return new Response(JSON.stringify(rows), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureOrdersTable(env.DB);
  const body = await request.json().catch(() => ({}));
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) {
    return new Response(JSON.stringify({ error: "Đơn hàng trống" }), { status: 400, headers: JSON_HEADERS });
  }

  const costMap = await loadCostMap(env.DB);
  let cupsCount = 0;
  let totalRevenue = 0;
  let totalCost = 0;

  const items = rawItems.map((it) => {
    const qty = Math.max(1, Math.round(Number(it.qty) || 1));
    const unitPrice = Math.max(0, Math.round(Number(it.unitPrice) || 0));
    const unitCost = costMap.has(it.id) ? costMap.get(it.id) : Math.max(0, Math.round(Number(it.unitCost) || 0));
    cupsCount += qty;
    totalRevenue += unitPrice * qty;
    totalCost += unitCost * qty;
    return {
      id: String(it.id || ""),
      name: String(it.name || "Món"),
      qty,
      unitPrice,
      unitCost,
      note: String(it.note || "").trim(),
    };
  });

  const profit = totalRevenue - totalCost;
  const id = body.id || `ord-${Date.now()}`;
  const orderDate = String(body.orderDate || new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
  const orderCode = String(body.orderCode || `CHAM${String(Date.now()).slice(-4)}`);
  const paymentMethod = body.paymentMethod === "cash" ? "cash" : "vietqr";
  const staff = auth.session.name || auth.session.username;
  const note = String(body.note || "").trim();

  await env.DB.prepare(
    "INSERT INTO orders (id, order_code, items_json, cups_count, total_revenue, total_cost, profit, payment_method, staff, note, order_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, orderCode, JSON.stringify(items), cupsCount, totalRevenue, totalCost, profit, paymentMethod, staff, note, orderDate).run();

  const isAdmin = auth.session.role === "admin";
  const resp = { id, orderCode, items: isAdmin ? items : items.map(({ id: i, name, qty, unitPrice, note: n }) => ({ id: i, name, qty, unitPrice, note: n })), cupsCount, totalRevenue, paymentMethod, staff, note, orderDate };
  if (isAdmin) {
    resp.totalCost = totalCost;
    resp.profit = profit;
  }
  return new Response(JSON.stringify(resp), { status: 201, headers: JSON_HEADERS });
}

export async function onRequestDelete({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureOrdersTable(env.DB);
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return new Response(JSON.stringify({ error: "Missing id" }), { status: 400, headers: JSON_HEADERS });
  }
  await env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(id).run();
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
