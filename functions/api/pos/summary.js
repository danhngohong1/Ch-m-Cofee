// Cloudflare Pages Function — Admin Revenue, Auto-Cost, Profit & Cashflow Summary (/api/pos/summary)
import { JSON_HEADERS, requireAuth } from "./_auth.js";

export async function onRequestGet({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }

  // Ensure orders table exists
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_code TEXT NOT NULL,
      items_json TEXT NOT NULL,
      cups_count INTEGER NOT NULL DEFAULT 1,
      total_revenue INTEGER NOT NULL,
      total_cost INTEGER NOT NULL DEFAULT 0,
      profit INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL CHECK (payment_method IN ('vietqr', 'cash', 'grab')),
      staff TEXT NOT NULL,
      note TEXT DEFAULT '',
      order_date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  const url = new URL(request.url);
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";

  let ordersRes;
  if (from && to) {
    ordersRes = await env.DB.prepare(
      "SELECT id, order_code, items_json, cups_count, total_revenue, total_cost, profit, payment_method, staff, order_date FROM orders WHERE order_date >= ? AND order_date <= ? ORDER BY order_date DESC, created_at DESC"
    ).bind(from, to).all();
  } else {
    ordersRes = await env.DB.prepare(
      "SELECT id, order_code, items_json, cups_count, total_revenue, total_cost, profit, payment_method, staff, order_date FROM orders ORDER BY order_date DESC, created_at DESC"
    ).all();
  }

  // Query Sổ Quỹ (transactions) from the exact same D1 database for unified cashflow
  let txRows = [];
  try {
    let txRes;
    if (from && to) {
      txRes = await env.DB.prepare(
        "SELECT id, type, amount, description, category, person, date FROM transactions WHERE date >= ? AND date <= ? ORDER BY date DESC"
      ).bind(from, to).all();
    } else {
      txRes = await env.DB.prepare(
        "SELECT id, type, amount, description, category, person, date FROM transactions ORDER BY date DESC"
      ).all();
    }
    txRows = txRes.results || [];
  } catch (_) {}

  let revenue = 0, cashRevenue = 0, qrRevenue = 0, grabRevenue = 0, totalCost = 0, cupsCount = 0;
  let cashCount = 0, qrCount = 0, grabCount = 0;
  const dailyMap = new Map();
  const topMap = new Map();

  for (const o of ordersRes.results || []) {
    const rev = Number(o.total_revenue) || 0;
    const cost = Number(o.total_cost) || 0;
    const cups = Number(o.cups_count) || 0;
    const prof = Number(o.profit) || (rev - cost);

    revenue += rev;
    totalCost += cost;
    cupsCount += cups;

    if (o.payment_method === "cash") {
      cashRevenue += rev;
      cashCount++;
    } else if (o.payment_method === "grab") {
      grabRevenue += rev;
      grabCount++;
    } else {
      qrRevenue += rev;
      qrCount++;
    }

    const d = o.order_date;
    if (!dailyMap.has(d)) {
      dailyMap.set(d, {
        date: d,
        orders: 0,
        cups: 0,
        cashRevenue: 0,
        qrRevenue: 0,
        grabRevenue: 0,
        revenue: 0,
        cost: 0,
        profit: 0,
      });
    }
    const dm = dailyMap.get(d);
    dm.orders++;
    dm.cups += cups;
    dm.revenue += rev;
    dm.cost += cost;
    dm.profit += prof;
    if (o.payment_method === "cash") dm.cashRevenue += rev;
    else if (o.payment_method === "grab") dm.grabRevenue += rev;
    else dm.qrRevenue += rev;

    try {
      const items = JSON.parse(o.items_json || "[]");
      for (const it of items) {
        if (it.id === "grab-import") continue;
        const key = it.name || "Món";
        if (!topMap.has(key)) topMap.set(key, { name: key, qty: 0, revenue: 0, cost: 0 });
        const tm = topMap.get(key);
        tm.qty += Number(it.qty) || 0;
        tm.revenue += (Number(it.unitPrice) || 0) * (Number(it.qty) || 0);
        tm.cost += (Number(it.unitCost) || 0) * (Number(it.qty) || 0);
      }
    } catch (_) {}
  }

  let fundDeposits = 0, fundExpenses = 0;
  for (const t of txRows) {
    if (t.type === "deposit") fundDeposits += Number(t.amount) || 0;
    else fundExpenses += Number(t.amount) || 0;
  }

  const grossProfit = revenue - totalCost;
  const profitMarginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;
  const netCashflow = fundDeposits + revenue - fundExpenses;

  const dailyBreakdown = [...dailyMap.values()].sort((a, b) => b.date.localeCompare(a.date));
  const topItems = [...topMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 10);

  return new Response(
    JSON.stringify({
      revenue,
      cashRevenue,
      qrRevenue,
      grabRevenue,
      cashCount,
      qrCount,
      grabCount,
      orderCount: (ordersRes.results || []).length,
      cupsCount,
      totalCost,
      grossProfit,
      profitMarginPct,
      fundDeposits,
      fundExpenses,
      netCashflow,
      dailyBreakdown,
      topItems,
    }),
    { status: 200, headers: JSON_HEADERS }
  );
}
