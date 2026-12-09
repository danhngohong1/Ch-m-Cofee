// Shared HMAC-SHA256 Session Auth & RBAC Helper for Chạm Coffee & Tea (manage + menu)
export const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };
export const COOKIE_NAME = "cham_pos_session";

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function b64urlEncode(str) {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return toHex(sig);
}

export function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return toHex(buf);
}

export async function ensureStaffTable(db) {
  if (!db) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS staff_users (
      username TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      hourly_rate INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

function getSecret(env) {
  return String(env.POS_AUTH_SECRET || env.POS_ADMIN_PASSWORD || "").trim();
}

export function getConfiguredUsers(env) {
  if (env.POS_USERS_JSON) {
    try {
      const parsed = JSON.parse(env.POS_USERS_JSON);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (_) {}
  }
  const users = {};
  const adminPass = String(env.POS_ADMIN_PASSWORD || "").trim();
  const staffPass = String(env.POS_STAFF_PASSWORD || "").trim();
  if (adminPass) {
    users.nhung = { pass: adminPass, role: "admin", name: "Nhung" };
    users.duc = { pass: adminPass, role: "admin", name: "Đức" };
  }
  if (staffPass) {
    users.nhanvien = { pass: staffPass, role: "staff", name: "Nhân viên" };
  }
  return users;
}

export async function createSessionCookie(env, userObj) {
  const secret = getSecret(env);
  const payload = b64urlEncode(
    JSON.stringify({
      u: userObj.username,
      name: userObj.name,
      role: userObj.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  );
  const sig = await hmacSign(secret, payload);
  const token = `${payload}.${sig}`;
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=604800`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`;
}

export async function getSession(request, env) {
  const secret = getSecret(env);
  if (!secret) return null;
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  const parts = match[1].split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = await hmacSign(secret, payload);
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(b64urlDecode(payload));
    if (!data || !data.u || !data.role || Date.now() > Number(data.exp || 0)) return null;
    return { username: data.u, name: data.name || data.u, role: data.role };
  } catch (_) {
    return null;
  }
}

export async function requireAuth(request, env, requiredRole = null) {
  const session = await getSession(request, env);
  if (!session) {
    return { error: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: JSON_HEADERS }) };
  }
  if (requiredRole === "admin" && session.role !== "admin") {
    return { error: new Response(JSON.stringify({ error: "Forbidden — Admin only" }), { status: 403, headers: JSON_HEADERS }) };
  }
  return { session };
}
