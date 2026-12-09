// Cloudflare Pages Function — Weekly Hourly Shift Registration & Payroll Summary API (/api/shifts)
// Staff: register into EMPTY slots only (cannot overwrite or delete).
// Admin (Nhung / Đức): assign, reassign, or delete any slot + view full weekly/monthly payroll hours.
import { JSON_HEADERS, requireAuth, ensureStaffTable } from "./pos/_auth.js";

async function ensureShiftsTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_date TEXT NOT NULL,
      shift_hour INTEGER NOT NULL,
      username TEXT NOT NULL,
      staff_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(shift_date, shift_hour)
    )`
  ).run();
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
    "SELECT shift_date, shift_hour, username, staff_name FROM shifts WHERE shift_date >= ? AND shift_date <= ? ORDER BY shift_date ASC, shift_hour ASC"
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

  if (!isAdmin) {
    // Staff can ONLY claim an EMPTY slot for themselves
    const existing = await env.DB.prepare(
      "SELECT username, staff_name FROM shifts WHERE shift_date = ? AND shift_hour = ?"
    ).bind(shiftDate, shiftHour).first();
    if (existing) {
      return new Response(
        JSON.stringify({
          error: `Khung ${String(shiftHour).padStart(2, "0")}:00 đã có ${existing.staff_name} đăng ký. Chỉ Nhung hoặc Đức mới có quyền sửa/xóa.`,
        }),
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

  // Admin (Nhung / Đức) can assign or reassign any slot
  const targetUser = String(body.username || auth.session.username).trim().toLowerCase();
  const targetName = String(body.staff_name || auth.session.name).trim() || targetUser;

  await env.DB.prepare(
    `INSERT INTO shifts (shift_date, shift_hour, username, staff_name)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(shift_date, shift_hour) DO UPDATE SET
       username = excluded.username,
       staff_name = excluded.staff_name`
  ).bind(shiftDate, shiftHour, targetUser, targetName).run();

  return new Response(
    JSON.stringify({ ok: true, shift_date: shiftDate, shift_hour: shiftHour, username: targetUser, staff_name: targetName }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestDelete({ request, env }) {
  // Strictly Admin-only (Nhung / Đức)
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });

  await ensureShiftsTable(env.DB);
  const url = new URL(request.url);
  const shiftDate = String(url.searchParams.get("date") || "").trim();
  const shiftHour = parseInt(url.searchParams.get("hour"), 10);

  if (!isValidDate(shiftDate) || Number.isNaN(shiftHour)) {
    return new Response(JSON.stringify({ error: "Thiếu ngày hoặc giờ cần xóa." }), { status: 400, headers: JSON_HEADERS });
  }

  await env.DB.prepare("DELETE FROM shifts WHERE shift_date = ? AND shift_hour = ?").bind(shiftDate, shiftHour).run();
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
