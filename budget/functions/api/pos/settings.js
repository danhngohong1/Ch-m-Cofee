// Cloudflare Pages Function — POS Settings & Menu Sync API (/api/pos/settings)
import { JSON_HEADERS, requireAuth } from "./_auth.js";

async function ensureTables(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS pos_settings (key TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS costing_state (key TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  ).run();
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureTables(env.DB);

  const settingsRow = await env.DB.prepare("SELECT payload FROM pos_settings WHERE key = 'vietqr'").first();
  const vietqr = settingsRow ? JSON.parse(settingsRow.payload) : { bankId: "", accountNo: "", accountName: "", template: "compact2" };

  const costRow = await env.DB.prepare("SELECT payload FROM costing_state WHERE key = 'main'").first();
  let menu = [];
  const isAdmin = auth.session.role === "admin";
  if (costRow && costRow.payload) {
    try {
      const data = JSON.parse(costRow.payload);
      const ings = Array.isArray(data.ingredients) ? data.ingredients : [];
      const ingMap = new Map(ings.map((i) => [i.id, i]));
      menu = (data.recipes || []).map((r) => {
        const sellS = Number(r.sellPrice) || 0;
        const sellM = Number(r.sellPriceM) || (sellS ? sellS + 6000 : 0);
        const sellL = Number(r.sellPriceL) || (sellS ? sellS + 12000 : 0);
        const item = {
          id: r.id,
          name: r.name,
          group: r.group || "Khác",
          sellPrice: sellS,
          sellPriceM: sellM,
          sellPriceL: sellL,
          note: r.note || "",
        };
        if (isAdmin) {
          let ingCostS = 0, ingCostM = 0, ingCostL = 0;
          for (const it of r.items || []) {
            const ing = ingMap.get(it.ingId);
            if (ing && Number(ing.qty) > 0) {
              const up = (Number(ing.buyPrice) || 0) / Number(ing.qty);
              const qS = Number(it.qty) || 0;
              const qM = it.qtyM !== undefined && it.qtyM !== "" ? (Number(it.qtyM) || 0) : qS * 1.35;
              const qL = it.qtyL !== undefined && it.qtyL !== "" ? (Number(it.qtyL) || 0) : qS * 1.75;
              ingCostS += up * qS;
              ingCostM += up * qM;
              ingCostL += up * qL;
            }
          }
          const ohS = Number(r.overhead) || 0;
          const ohM = r.overheadM !== undefined ? (Number(r.overheadM) || 0) : (ohS ? ohS + 300 : 0);
          const ohL = r.overheadL !== undefined ? (Number(r.overheadL) || 0) : (ohS ? ohS + 800 : 0);
          item.unitCost  = Math.round(ingCostS + ohS);
          item.unitCostM = Math.round(ingCostM + ohM);
          item.unitCostL = Math.round(ingCostL + ohL);
        }
        return item;
      });
    } catch (_) {}
  }

  return new Response(JSON.stringify({ vietqr, menu }), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPut({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) {
    return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  }
  await ensureTables(env.DB);

  const body = await request.json().catch(() => ({}));
  if (body.vietqr) {
    const cleanQr = {
      bankId: String(body.vietqr.bankId || "").trim().toUpperCase(),
      accountNo: String(body.vietqr.accountNo || "").trim().replace(/\s+/g, ""),
      accountName: String(body.vietqr.accountName || "").trim().toUpperCase(),
      template: String(body.vietqr.template || "compact2"),
    };
    await env.DB.prepare(
      "INSERT INTO pos_settings (key, payload, updated_at) VALUES ('vietqr', ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP"
    ).bind(JSON.stringify(cleanQr)).run();
  }

  // Optional: update menu sellPrice values directly into costing_state so budget.cham.info.vn stays synced
  if (body.priceUpdates && typeof body.priceUpdates === "object") {
    const costRow = await env.DB.prepare("SELECT payload FROM costing_state WHERE key = 'main'").first();
    if (costRow && costRow.payload) {
      const data = JSON.parse(costRow.payload);
      if (Array.isArray(data.recipes)) {
        data.recipes.forEach((r) => {
          const upd = body.priceUpdates[r.id];
          if (upd !== undefined) {
            if (upd && typeof upd === "object") {
              if (upd.S !== undefined) r.sellPrice  = Math.max(0, Math.round(Number(upd.S) || 0));
              if (upd.M !== undefined) r.sellPriceM = Math.max(0, Math.round(Number(upd.M) || 0));
              if (upd.L !== undefined) r.sellPriceL = Math.max(0, Math.round(Number(upd.L) || 0));
            } else {
              r.sellPrice = Math.max(0, Math.round(Number(upd) || 0));
            }
          }
        });
        await env.DB.prepare(
          "UPDATE costing_state SET payload = ?, updated_at = CURRENT_TIMESTAMP WHERE key = 'main'"
        ).bind(JSON.stringify(data)).run();
      }
    }
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
