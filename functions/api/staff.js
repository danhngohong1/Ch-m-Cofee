// Cloudflare Pages Function — Staff Account Management API (/api/staff)
// Admin-only (Nhung / Đức): Create, edit, reset password, delete staff accounts in D1
import {
  JSON_HEADERS,
  requireAuth,
  ensureStaffTable,
  randomHex,
  hashPassword,
} from "./pos/_auth.js";

const RESERVED = new Set(["nhung", "duc", "admin", "root"]);

function normalizeUsername(raw) {
  return String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 32);
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  await ensureStaffTable(env.DB);
  const { results } = await env.DB.prepare(
    "SELECT username, name, hourly_rate, active, created_at FROM staff_users ORDER BY created_at DESC"
  ).all();
  return new Response(JSON.stringify({ staff: results || [] }), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  await ensureStaffTable(env.DB);

  const body = await request.json().catch(() => ({}));
  const username = normalizeUsername(body.username);
  const name = String(body.name || "").trim();
  const password = String(body.password || "");
  const hourlyRate = Math.max(0, Math.round(Number(body.hourly_rate) || 0));
  const active = body.active === false || body.active === 0 ? 0 : 1;

  if (!username || username.length < 2) {
    return new Response(JSON.stringify({ error: "Tên đăng nhập tối thiểu 2 ký tự (không dấu, viết liền)." }), { status: 400, headers: JSON_HEADERS });
  }
  if (RESERVED.has(username)) {
    return new Response(JSON.stringify({ error: `Tài khoản "${username}" là tài khoản quản lý hệ thống.` }), { status: 400, headers: JSON_HEADERS });
  }
  if (!name) {
    return new Response(JSON.stringify({ error: "Vui lòng nhập tên hiển thị của nhân viên." }), { status: 400, headers: JSON_HEADERS });
  }

  const existing = await env.DB.prepare("SELECT username, password_hash, salt FROM staff_users WHERE username = ?").bind(username).first();

  if (!existing && password.length < 4) {
    return new Response(JSON.stringify({ error: "Mật khẩu tối thiểu 4 ký tự." }), { status: 400, headers: JSON_HEADERS });
  }

  let salt = existing ? existing.salt : randomHex(16);
  let passwordHash = existing ? existing.password_hash : "";
  if (password) {
    if (password.length < 4) {
      return new Response(JSON.stringify({ error: "Mật khẩu mới tối thiểu 4 ký tự." }), { status: 400, headers: JSON_HEADERS });
    }
    salt = randomHex(16);
    passwordHash = await hashPassword(password, salt);
  }

  await env.DB.prepare(
    `INSERT INTO staff_users (username, name, password_hash, salt, hourly_rate, active)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(username) DO UPDATE SET
       name = excluded.name,
       password_hash = excluded.password_hash,
       salt = excluded.salt,
       hourly_rate = excluded.hourly_rate,
       active = excluded.active`
  ).bind(username, name, passwordHash, salt, hourlyRate, active).run();

  return new Response(JSON.stringify({ ok: true, username, name, hourly_rate: hourlyRate, active }), { status: 200, headers: JSON_HEADERS });
}

export async function onRequestDelete({ request, env }) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  if (!env.DB) return new Response(JSON.stringify({ error: "D1 database not bound" }), { status: 503, headers: JSON_HEADERS });
  await ensureStaffTable(env.DB);

  const url = new URL(request.url);
  const username = normalizeUsername(url.searchParams.get("username"));
  if (!username) {
    return new Response(JSON.stringify({ error: "Thiếu username cần xóa." }), { status: 400, headers: JSON_HEADERS });
  }
  await env.DB.prepare("DELETE FROM staff_users WHERE username = ?").bind(username).run();
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
}
