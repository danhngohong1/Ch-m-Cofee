// Cloudflare Pages Function — Shared Auth API (/api/pos/auth)
// Supports both Env Admin/Default accounts AND D1 staff_users accounts created in manage.cham.info.vn
import {
  JSON_HEADERS,
  getConfiguredUsers,
  createSessionCookie,
  clearSessionCookie,
  getSession,
  ensureStaffTable,
  hashPassword,
} from "./_auth.js";

export async function onRequestGet({ request, env }) {
  const users = getConfiguredUsers(env);
  const configured = Object.keys(users).length > 0;
  const session = await getSession(request, env);
  if (!session) {
    return new Response(JSON.stringify({ authenticated: false, configured }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }
  return new Response(
    JSON.stringify({
      authenticated: true,
      configured,
      user: session.username,
      name: session.name,
      role: session.role,
    }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestPost({ request, env }) {
  const users = getConfiguredUsers(env);
  if (Object.keys(users).length === 0) {
    return new Response(
      JSON.stringify({
        error: "Chưa cấu hình mật khẩu trong Cloudflare Pages (POS_ADMIN_PASSWORD / POS_STAFF_PASSWORD).",
      }),
      { status: 503, headers: JSON_HEADERS }
    );
  }
  const body = await request.json().catch(() => ({}));
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");

  let authedUser = null;

  // 1. Check configured env accounts (nhung, duc, nhanvien)
  const entry = users[username];
  if (entry && entry.pass === password) {
    authedUser = {
      username,
      name: entry.name || username,
      role: entry.role || "staff",
    };
  }

  // 2. Check dynamic staff accounts in Cloudflare D1 (staff_users)
  if (!authedUser && env.DB && username) {
    try {
      await ensureStaffTable(env.DB);
      const row = await env.DB.prepare(
        "SELECT username, name, password_hash, salt, active FROM staff_users WHERE username = ?"
      ).bind(username).first();
      if (row && Number(row.active) === 1) {
        const computed = await hashPassword(password, row.salt);
        if (computed === row.password_hash) {
          authedUser = {
            username: row.username,
            name: row.name,
            role: "staff",
          };
        }
      }
    } catch (_) {}
  }

  if (!authedUser) {
    return new Response(JSON.stringify({ error: "Sai tài khoản hoặc mật khẩu." }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }

  const cookie = await createSessionCookie(env, authedUser);

  return new Response(
    JSON.stringify({
      authenticated: true,
      user: authedUser.username,
      name: authedUser.name,
      role: authedUser.role,
    }),
    {
      status: 200,
      headers: { ...JSON_HEADERS, "Set-Cookie": cookie },
    }
  );
}

export async function onRequestDelete() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { ...JSON_HEADERS, "Set-Cookie": clearSessionCookie() },
  });
}
