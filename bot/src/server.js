// Main HTTP Server for Chạm Fanpage Bot & Dashboard (https://bot.cham.info.vn)
// Zero-dependency Node.js 20+ HTTP server optimized for Google Cloud Run Free ($0/month)
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CONFIG, vnTodayISO, vnNowHM } from "./config.js";
import { loadState, saveState, loadLiveMenu } from "./db.js";
import { getProviderAvailability, runAICouncil } from "./ai-council.js";
import {
  handleTelegramUpdate,
  generatePostForDate,
  sendDraftToTelegram,
  sendAdminMessage,
  buildFullCaption,
} from "./telegram.js";
import { publishToEnabledChannels, fetchPageStats, fetchPostMetrics } from "./facebook.js";

const PUBLIC_INDEX = path.resolve(process.cwd(), "public", "index.html");

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

// Signed HMAC session cookie (nhung / duc)
function signSession(userObj) {
  const payload = Buffer.from(JSON.stringify({ ...userObj, exp: Date.now() + 7 * 86400 * 1000 })).toString("base64url");
  const sig = crypto.createHmac("sha256", CONFIG.auth.sessionSecret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySession(req) {
  const cookie = String(req.headers.cookie || "");
  const m = cookie.match(/cham_bot_sess=([^;]+)/);
  if (!m) return null;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", CONFIG.auth.sessionSecret).update(payload).digest("base64url");
  if (sig !== expected) return null;
  try {
    const obj = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (obj.exp < Date.now()) return null;
    return obj;
  } catch (_) {
    return null;
  }
}

function requireAdmin(req, res) {
  const user = verifySession(req);
  if (!user) {
    sendJson(res, 401, { error: "Chưa đăng nhập" });
    return null;
  }
  return user;
}

function verifyCron(req, res) {
  const secret = req.headers["x-cron-secret"] || new URL(req.url, "http://localhost").searchParams.get("secret");
  if (secret !== CONFIG.auth.cronSecret) {
    sendJson(res, 403, { error: "Invalid cron secret" });
    return false;
  }
  return true;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

  try {
    // 1. Health check (Cloud Run readiness)
    if (method === "GET" && pathname === "/api/health") {
      const state = await loadState();
      return sendJson(res, 200, {
        ok: true,
        service: "cham-fanpage-bot",
        version: "2.0.0",
        todayVN: vnTodayISO(0),
        nowVN: vnNowHM(),
        providers: getProviderAvailability(state.settings),
        d1Connected: Boolean(CONFIG.d1.databaseId && CONFIG.d1.apiToken),
        telegramConfigured: Boolean(CONFIG.telegram.botToken),
        facebookConfigured: Boolean(CONFIG.facebook.pageId && CONFIG.facebook.pageAccessToken),
      });
    }

    // 2. Dashboard UI
    if (method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      const html = fs.readFileSync(PUBLIC_INDEX, "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(html);
    }

    // 3. Telegram Webhook
    if (method === "POST" && pathname === "/webhook/telegram") {
      if (CONFIG.telegram.webhookSecret && req.headers["x-telegram-bot-api-secret-token"] !== CONFIG.telegram.webhookSecret) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const update = await readBody(req);
      const out = await handleTelegramUpdate(update);
      return sendJson(res, 200, out);
    }

    // 4. Cron Endpoints (called by Google Cloud Scheduler)
    if (method === "POST" && pathname === "/cron/daily-draft") {
      if (!verifyCron(req, res)) return;
      const state = await loadState();
      const today = vnTodayISO(0);
      const existing = state.posts.find((p) => p.date === today && ["scheduled", "published"].includes(p.status));
      if (existing) {
        await sendAdminMessage(
          `☀️ <b>Chào buổi sáng!</b> Hôm nay (${today}) đã có bài duyệt sẵn từ đầu tuần:\n📌 <i>${existing.topic}</i>\n⏰ Sẽ tự động đăng lúc <b>${existing.publishTime}</b> (hoặc mở ${CONFIG.baseUrl} để đổi bài).`
        );
        return sendJson(res, 200, { ok: true, skipped: true, reason: "already_scheduled", postId: existing.id });
      }
      const post = await generatePostForDate(state, { date: today });
      for (const chatId of CONFIG.telegram.allowedIds) {
        post.telegramMsgId = await sendDraftToTelegram(chatId, post);
      }
      await saveState(state);
      return sendJson(res, 200, { ok: true, created: post.id });
    }

    if (method === "POST" && pathname === "/cron/publish-due") {
      if (!verifyCron(req, res)) return;
      const state = await loadState();
      const today = vnTodayISO(0);
      const nowHM = vnNowHM();
      const published = [];
      const missed = [];

      for (const p of state.posts) {
        if (p.date > today) continue;
        if (p.date === today && p.publishTime > nowHM) continue;

        if (p.status === "scheduled" && (p.imageFileId || p.imageUrl)) {
          try {
            const out = await publishToEnabledChannels({
              post: p,
              fullFbCaption: buildFullCaption(p.final),
              settings: state.settings,
            });
            p.status = "published";
            p.publishResults = out;
            if (out.facebook) {
              p.fbPostId = out.facebook.fbPostId;
              p.fbPermalink = out.facebook.fbPermalink;
            }
            p.updatedAt = new Date().toISOString();
            published.push(p.id);
            const okChannels = [
              out.facebook ? "Facebook" : null,
              out.instagram ? "Instagram" : null,
              out.threads ? "Threads" : null,
              out.tiktok ? "TikTok Ảnh (nháp)" : null,
            ].filter(Boolean).join(", ");
            await sendAdminMessage(`🎉 <b>Đã tự động đăng bài ngày ${p.date} (${okChannels})!</b>${p.fbPermalink ? `\n🔗 ${p.fbPermalink}` : ""}`);
          } catch (err) {
            await sendAdminMessage(`❌ <b>Lỗi đăng bài ngày ${p.date}:</b> ${err.message}`);
          }
        } else if (p.status === "draft" || p.status === "waiting_image") {
          p.status = "missed";
          p.updatedAt = new Date().toISOString();
          missed.push(p.id);
          await sendAdminMessage(`⏰ <b>Bài ngày ${p.date} đã lỡ giờ đăng (${p.publishTime})</b> vì chưa duyệt hoặc chưa có ảnh. Hệ thống không tự đăng — hãy vào Telegram hoặc ${CONFIG.baseUrl} để đăng ngay hoặc bỏ.`);
        }
      }
      await saveState(state);
      return sendJson(res, 200, { ok: true, published, missed });
    }

    if (method === "POST" && pathname === "/cron/morning-report") {
      if (!verifyCron(req, res)) return;
      const state = await loadState();
      const page = await fetchPageStats();
      const recentPublished = state.posts.filter((p) => p.status === "published" && p.fbPostId).slice(0, 7);
      for (const p of recentPublished) {
        const m = await fetchPostMetrics(p.fbPostId);
        if (m) p.metrics = m;
      }
      const todayPost = state.posts.find((p) => p.date === vnTodayISO(0) && p.status !== "skipped");
      const totalInteract = recentPublished.reduce((s, p) => s + (p.metrics?.reactions || 0) + (p.metrics?.comments || 0) + (p.metrics?.shares || 0), 0);
      await saveState(state);
      await sendAdminMessage(
        `📊 <b>BÁO CÁO SÁNG FANPAGE CHẠM (${vnTodayISO(0)})</b>\n` +
        `• Người theo dõi: <b>${page ? page.followers : "Chưa gắn FB Token"}</b>\n` +
        `• 7 bài gần nhất: <b>${totalInteract}</b> tương tác (reaction + bình luận + chia sẻ)\n` +
        `• Bài hôm nay: <b>${todayPost ? `${todayPost.topic} [${todayPost.status}]` : "Chưa có bài"}</b>\n` +
        `🌐 Dashboard: ${CONFIG.baseUrl}`
      );
      return sendJson(res, 200, { ok: true, followers: page?.followers || 0, totalInteract });
    }

    // 5. Dashboard Auth APIs
    if (method === "POST" && pathname === "/api/auth/login") {
      const body = await readBody(req);
      const u = String(body.username || "").trim().toLowerCase();
      const p = String(body.password || "");
      const acc = CONFIG.auth.admins[u];
      if (!acc || acc.password !== p) {
        return sendJson(res, 401, { error: "Sai tài khoản hoặc mật khẩu (chỉ dành cho Nhung / Đức)." });
      }
      const token = signSession({ username: u, name: acc.name, role: "admin" });
      return sendJson(
        res,
        200,
        { ok: true, user: { username: u, name: acc.name } },
        { "Set-Cookie": `cham_bot_sess=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800` }
      );
    }

    if (method === "POST" && pathname === "/api/auth/logout") {
      return sendJson(res, 200, { ok: true }, { "Set-Cookie": "cham_bot_sess=; Path=/; HttpOnly; Max-Age=0" });
    }

    if (method === "GET" && pathname === "/api/auth/me") {
      const user = verifySession(req);
      if (!user) return sendJson(res, 401, { authenticated: false });
      return sendJson(res, 200, { authenticated: true, user });
    }

    // 6. Protected Dashboard APIs
    if (pathname.startsWith("/api/")) {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      if (method === "GET" && pathname === "/api/dashboard") {
        const state = await loadState();
        const menu = await loadLiveMenu();
        const today = vnTodayISO(0);
        return sendJson(res, 200, {
          today,
          now: vnNowHM(),
          settings: state.settings,
          posts: state.posts.slice(0, 60),
          apiStatsToday: state.apiStats[today] || {},
          providers: getProviderAvailability(state.settings),
          menuCount: menu.length,
          d1Connected: Boolean(CONFIG.d1.databaseId && CONFIG.d1.apiToken),
          telegramConfigured: Boolean(CONFIG.telegram.botToken),
          facebookConfigured: Boolean(CONFIG.facebook.pageId && CONFIG.facebook.pageAccessToken),
        });
      }

      if (method === "PUT" && pathname === "/api/settings") {
        const body = await readBody(req);
        const state = await loadState();
        // Preserve existing secret tokens if UI leaves them blank
        if (body.channels && state.settings.channels) {
          const prev = state.settings.channels;
          const next = body.channels;
          body.channels = {
            facebook: {
              enabled: next.facebook?.enabled !== false,
              pageId: next.facebook?.pageId ?? prev.facebook?.pageId ?? "",
              pageAccessToken: next.facebook?.pageAccessToken ? next.facebook.pageAccessToken : (prev.facebook?.pageAccessToken || ""),
            },
            instagram: {
              enabled: Boolean(next.instagram?.enabled),
              userId: next.instagram?.userId ?? prev.instagram?.userId ?? "",
            },
            threads: {
              enabled: Boolean(next.threads?.enabled),
              userId: next.threads?.userId ?? prev.threads?.userId ?? "",
              accessToken: next.threads?.accessToken ? next.threads.accessToken : (prev.threads?.accessToken || ""),
            },
            tiktok: {
              enabled: Boolean(next.tiktok?.enabled),
              accessToken: next.tiktok?.accessToken ? next.tiktok.accessToken : (prev.tiktok?.accessToken || ""),
            },
          };
        }
        state.settings = { ...state.settings, ...body };
        await saveState(state);
        return sendJson(res, 200, { ok: true });
      }

      if (method === "POST" && pathname === "/api/posts/generate") {
        const body = await readBody(req);
        const state = await loadState();
        const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || "") ? body.date : vnTodayISO(0);
        const post = await generatePostForDate(state, {
          date,
          topic: String(body.topic || "").trim(),
          pillar: String(body.pillar || "").trim(),
          publishTime: String(body.publishTime || "").trim(),
        });
        if (body.sendToTelegram) {
          for (const chatId of CONFIG.telegram.allowedIds) {
            post.telegramMsgId = await sendDraftToTelegram(chatId, post);
          }
        }
        await saveState(state);
        return sendJson(res, 201, { ok: true, post });
      }

      if (method === "POST" && pathname === "/api/posts/generate-week") {
        const body = await readBody(req);
        const state = await loadState();
        const created = [];
        for (let i = 0; i < 7; i++) {
          const d = vnTodayISO(i);
          const exists = state.posts.some((p) => p.date === d && ["scheduled", "published", "draft", "waiting_image"].includes(p.status));
          if (exists) continue;
          const post = await generatePostForDate(state, { date: d });
          if (body.sendToTelegram) {
            for (const chatId of CONFIG.telegram.allowedIds) {
              post.telegramMsgId = await sendDraftToTelegram(chatId, post);
            }
          }
          created.push(post);
        }
        await saveState(state);
        return sendJson(res, 201, { ok: true, count: created.length, posts: created });
      }

      if (method === "PATCH" && pathname.startsWith("/api/posts/")) {
        const id = decodeURIComponent(pathname.slice("/api/posts/".length));
        const body = await readBody(req);
        const state = await loadState();
        const post = state.posts.find((p) => p.id === id);
        if (!post) return sendJson(res, 404, { error: "Không tìm thấy bài viết" });
        if (body.caption !== undefined) post.final.caption = String(body.caption);
        if (body.imagePrompt !== undefined) post.final.imagePrompt = String(body.imagePrompt);
        if (body.publishTime !== undefined) post.publishTime = String(body.publishTime);
        if (body.date !== undefined) post.date = String(body.date);
        if (body.imageUrl !== undefined) post.imageUrl = String(body.imageUrl).trim();
        if (body.status !== undefined) post.status = String(body.status);
        post.updatedAt = new Date().toISOString();
        await saveState(state);
        return sendJson(res, 200, { ok: true, post });
      }

      if (method === "POST" && pathname.endsWith("/publish") && pathname.startsWith("/api/posts/")) {
        const id = decodeURIComponent(pathname.slice("/api/posts/".length, -"/publish".length));
        const state = await loadState();
        const post = state.posts.find((p) => p.id === id);
        if (!post) return sendJson(res, 404, { error: "Không tìm thấy bài viết" });
        const out = await publishToEnabledChannels({
          post,
          fullFbCaption: buildFullCaption(post.final),
          settings: state.settings,
        });
        post.status = "published";
        post.publishResults = out;
        if (out.facebook) {
          post.fbPostId = out.facebook.fbPostId;
          post.fbPermalink = out.facebook.fbPermalink;
        }
        post.updatedAt = new Date().toISOString();
        await saveState(state);
        return sendJson(res, 200, { ok: true, post, results: out });
      }

      if (method === "DELETE" && pathname.startsWith("/api/posts/")) {
        const id = decodeURIComponent(pathname.slice("/api/posts/".length));
        const state = await loadState();
        state.posts = state.posts.filter((p) => p.id !== id);
        await saveState(state);
        return sendJson(res, 200, { ok: true });
      }
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    console.error("[SERVER]", method, pathname, err);
    sendJson(res, 500, { error: err.message || "Internal server error" });
  }
});

server.listen(CONFIG.port, () => {
  console.log(`Chạm Fanpage Bot V2 listening on http://localhost:${CONFIG.port}`);
});
