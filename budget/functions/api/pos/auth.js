// Cloudflare Pages Function — POS Auth API (/api/pos/auth)
import {
  JSON_HEADERS,
  getConfiguredUsers,
  createSessionCookie,
  clearSessionCookie,
  getSession,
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
  const entry = users[username];

  if (!entry || entry.pass !== password) {
    return new Response(JSON.stringify({ error: "Sai tài khoản hoặc mật khẩu." }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }

  const cookie = await createSessionCookie(env, {
    username,
    name: entry.name || username,
    role: entry.role || "staff",
  });

  return new Response(
    JSON.stringify({
      authenticated: true,
      user: username,
      name: entry.name || username,
      role: entry.role || "staff",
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
