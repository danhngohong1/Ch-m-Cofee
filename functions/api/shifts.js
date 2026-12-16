// Cloudflare Pages Function — Weekly Hourly Shift Registration & Payroll Summary API (/api/shifts)
// Supports up to 2 staff members per hourly slot.
// Staff: register into slots with < 2 people (cannot register twice in same hour, cannot overwrite or delete).
// Admin (Nhung / Đức): assign up to 2 staff, edit, or delete any slot + view full weekly/monthly payroll hours.
import { JSON_HEADERS, requireAuth, ensureStaffTable } from "./pos/_auth.js";

const MAX_STAFF_PER_SLOT = 2;

async function ensureShiftsTable(db) {
  const existing = await db.prepare(
    "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'shifts'"
  ).first();

  if (!existing) {
    await db.prepare(
      `CREATE TABLE IF NOT EXISTS shifts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shift_date TEXT NOT NULL,
        shift_hour INTEGER NOT NULL,
        username TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(shift_date, shift_hour, username)
      )`
    ).run();
    return;
  }

  // Migrate legacy schema (UNIQUE(shift_date, shift_hour)) -> UNIQUE(shift_date, shift_hour, username)
  const ddl = String(existing.sql || "").replace(/\s+/g, " ").toLowerCase();
  if (!ddl.includes("unique(shift_date, shift_hour, username)") && !ddl.includes("unique (shift_date, shift_hour, username)")) {
    await db.prepare(
      `CREATE TABLE IF NOT EXISTS shifts_v2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shift_date TEXT NOT NULL,
        shift_hour INTEGER NOT NULL,
        username TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(shift_date, shift_hour, username)
      )`
    ).run();
    await db.prepare(
      `INSERT OR IGNORE INTO shifts_v2 (id, shift_date, shift_hour, username, staff_name, created_at)
       SELECT id, shift_date, shift_hour, username, staff_name, created_at FROM shifts`
    ).run();
    await db.prepare("DROP TABLE shifts").run();
    await db.prepare("ALTER TABLE shifts_v2 RENAME TO shifts").run();
  }
}

function isValidDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
}

function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });

  await ensureStaffTable(env.DB);
  await ensureShiftsTable(env.DB);

  const url = new URL(request.url);
  const weekStart = url.searchParams.get("weekStart") || new Date().toISOString().slice(0, 10);
  const month = url.searchParams.get("month") || weekStart.slice(0, 7);
  if (!isValidDate(weekStart) || !/^\d{4}-\d{2}$/.test(month)) {
    return new Response(JSON.stringify({ error: "Invalid date or month parameter" }), { status: 400, headers: JSON_HEADERS });
  }
  const weekEnd = addDays(weekStart, 6);

  const { results: weekShifts } = await env.DB.prepare(
    "SELECT id, shift_date, shift_hour, username, staff_name FROM shifts WHERE shift_date >= ? AND shift_date <= ? ORDER BY shift_date ASC, shift_hour ASC, id ASC"
  ).bind(weekStart, weekEnd).all();

  const { results: monthRows } = await env.DB.prepare(
    "SELECT username, staff_name, COUNT(*) as hours FROM shifts WHERE shift_date LIKE ? GROUP BY username, staff_name"
  ).bind(`${month}-%`).all();

  const { results: weekRows } = await env.DB.prepare(
    "SELECT username, staff_name, COUNT(*) as hours FROM shifts WHERE shift_date >= ? AND shift_date <= ? GROUP BY username, staff_name"
  ).bind(weekStart, weekEnd).all();

  const isAdmin = auth.session.role === "admin";

  if (!isAdmin) {
    const myWeek = (weekRows || []).filter((r) => r.username === auth.session.username).reduce((s, r) => s + Number(r.hours || 0), 0);
    const myMonth = (monthRows || []).filter((r) => r.username === auth.session.username).reduce((s, r) => s + Number(r.hours || 0), 0);
    return new Response(
      JSON.stringify({
        weekStart,
        weekEnd,
        month,
        maxPerSlot: MAX_STAFF_PER_SLOT,
        weekShifts: weekShifts || [],
        myWeekHours: myWeek,
        myMonthHours: myMonth,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  // Admin: combine all staff accounts + Nhung/Đức + any shift user into payroll summary
  const { results: staffList } = await env.DB.prepare(
    "SELECT username, name, hourly_rate, active FROM staff_users ORDER BY name ASC"
  ).all();

  const map = new Map();
  for (const st of staffList || []) {
    map.set(st.username, {
      username: st.username,
      name: st.name,
      hourly_rate: Number(st.hourly_rate) || 0,
      active: Number(st.active) === 1,
      weekHours: 0,
      monthHours: 0,
    });
  }
  for (const adm of [
    { username: "nhung", name: "Nhung" },
    { username: "duc", name: "Đức" },
  ]) {
    if (!map.has(adm.username)) {
      map.set(adm.username, { username: adm.username, name: adm.name, hourly_rate: 0, active: true, weekHours: 0, monthHours: 0 });
    }
  }
  for (const r of weekRows || []) {
    if (!map.has(r.username)) {
      map.set(r.username, { username: r.username, name: r.staff_name, hourly_rate: 0, active: true, weekHours: 0, monthHours: 0 });
    }
    map.get(r.username).weekHours += Number(r.hours || 0);
  }
  for (const r of monthRows || []) {
    if (!map.has(r.username)) {
      map.set(r.username, { username: r.username, name: r.staff_name, hourly_rate: 0, active: true, weekHours: 0, monthHours: 0 });
    }
    map.get(r.username).monthHours += Number(r.hours || 0);
  }

  return new Response(
    JSON.stringify({
      weekStart,
      weekEnd,
      month,
      maxPerSlot: MAX_STAFF_PER_SLOT,
      weekShifts: weekShifts || [],
      payroll: [...map.values()],
      staffList: staffList || [],
    }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });

  await ensureShiftsTable(env.DB);
  const body = await request.json().catch(() => ({}));
  const shiftDate = String(body.shift_date || "").trim();
  const shiftHour = parseInt(body.shift_hour, 10);

  if (!isValidDate(shiftDate) || Number.isNaN(shiftHour) || shiftHour < 7 || shiftHour > 21) {
    return new Response(JSON.stringify({ error: "Ngày hoặc khung giờ không hợp lệ (07:00 – 22:00)." }), { status: 400, headers: JSON_HEADERS });
  }

  const isAdmin = auth.session.role === "admin";
  const hrStr = `${String(shiftHour).padStart(2, "0")}:00`;

  if (!isAdmin) {
    // Staff can claim a slot if < 2 people and not already registered in this slot
    const { results: current } = await env.DB.prepare(
      "SELECT username, staff_name FROM shifts WHERE shift_date = ? AND shift_hour = ? ORDER BY id ASC"
    ).bind(shiftDate, shiftHour).all();
    const list = current || [];

    if (list.some((r) => r.username === auth.session.username)) {
      return new Response(
        JSON.stringify({ error: `Bạn đã đăng ký khung ${hrStr} rồi. Nếu cần hủy/đổi vui lòng báo Nhung hoặc Đức.` }),
        { status: 409, headers: JSON_HEADERS }
      );
    }
    if (list.length >= MAX_STAFF_PER_SLOT) {
      const names = list.map((r) => r.staff_name).join(", ");
      return new Response(
        JSON.stringify({ error: `Khung ${hrStr} đã đủ ${MAX_STAFF_PER_SLOT} người trực (${names}). Chỉ Nhung hoặc Đức mới có quyền sửa/xóa.` }),
        { status: 409, headers: JSON_HEADERS }
      );
    }

    await env.DB.prepare(
      "INSERT INTO shifts (shift_date, shift_hour, username, staff_name) VALUES (?, ?, ?, ?)"
    ).bind(shiftDate, shiftHour, auth.session.username, auth.session.name).run();
    return new Response(
      JSON.stringify({ ok: true, shift_date: shiftDate, shift_hour: shiftHour, username: auth.session.username, staff_name: auth.session.name }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  // Admin (Nhung / Đức): set 0, 1, or 2 staff for this slot
  if (Array.isArray(body.staff)) {
    const seen = new Set();
    const clean = [];
    for (const item of body.staff) {
      const u = String(item?.username || "").trim().toLowerCase();
      if (!u || seen.has(u)) continue;
      seen.add(u);
      const n = String(item?.staff_name || u).trim() || u;
      clean.push({ username: u, staff_name: n });
      if (clean.length >= MAX_STAFF_PER_SLOT) break;
    }

    await env.DB.prepare("DELETE FROM shifts WHERE shift_date = ? AND shift_hour = ?").bind(shiftDate, shiftHour).run();
    for (const st of clean) {
      await env.DB.prepare(
        "INSERT INTO shifts (shift_date, shift_hour, username, staff_name) VALUES (?, ?, ?, ?)"
      ).bind(shiftDate, shiftHour, st.username, st.staff_name).run();
    }

    return new Response(
      JSON.stringify({ ok: true, shift_date: shiftDate, shift_hour: shiftHour, staff: clean }),
      { status: 200, headers: JSON_HEADERS }
    );
  }

  // Fallback single-user admin add
  const targetUser = String(body.username || auth.session.username).trim().toLowerCase();
  const targetName = String(body.staff_name || auth.session.name).trim() || targetUser;
  const { results: current } = await env.DB.prepare(
    "SELECT username FROM shifts WHERE shift_date = ? AND shift_hour = ?"
  ).bind(shiftDate, shiftHour).all();
  if ((current || []).length >= MAX_STAFF_PER_SLOT && !(current || []).some((r) => r.username === targetUser)) {
    return new Response(JSON.stringify({ error: `Khung ${hrStr} đã đủ ${MAX_STAFF_PER_SLOT} người trực.` }), { status: 409, headers: JSON_HEADERS });
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO shifts (shift_date, shift_hour, username, staff_name) VALUES (?, ?, ?, ?)"
  ).bind(shiftDate, shiftHour, targetUser, targetName).run();

  return new Response(
    JSON.stringify({ ok: true, shift_date: shiftDate, shift_hour: shiftHour, username: targetUser, staff_name: targetName }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestDelete({ request, env }) {
  // Admin (Nhung / Đức) can delete any shift; Staff can delete ONLY their own shift
  const auth = await requireAuth(request, env);
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });

  await ensureShiftsTable(env.DB);
  const url = new URL(request.url);
  const shiftDate = String(url.searchParams.get("date") || "").trim();
  const shiftHour = parseInt(url.searchParams.get("hour"), 10);
  const reqUsername = String(url.searchParams.get("username") || "").trim().toLowerCase();

  if (!isValidDate(shiftDate) || Number.isNaN(shiftHour)) {
    return new Response(JSON.stringify({ error: "Thiếu ngày hoặc giờ cần xóa." }), { status: 400, headers: JSON_HEADERS });
  }

  const isAdmin = auth.session.role === "admin";
  if (!isAdmin) {
    // Staff can ONLY delete their own shift registration
    const targetUser = auth.session.username;
    if (reqUsername && reqUsername !== targetUser) {
      return new Response(JSON.stringify({ error: "Bạn chỉ có thể xóa ca trực do chính mình đăng ký." }), { status: 403, headers: JSON_HEADERS });
    }
    await env.DB.prepare("DELETE FROM shifts WHERE shift_date = ? AND shift_hour = ? AND username = ?")
      .bind(shiftDate, shiftHour, targetUser)
      .run();
    return new Response(JSON.stringify({ ok: true, deletedSelf: true }), { status: 200, headers: JSON_HEADERS });
  }

  if (reqUsername) {
    await env.DB.prepare("DELETE FROM shifts WHERE shift_date = ? AND shift_hour = ? AND username = ?").bind(shiftDate, shiftHour, reqUsername).run();
  } else {
    await env.DB.prepare("DELETE FROM shifts WHERE shift_date = ? AND shift_hour = ?").bind(shiftDate, shiftHour).run();
  }
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
