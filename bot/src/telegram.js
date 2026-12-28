// Telegram Bot API Handler: 1-Tap Approve/Rewrite/Edit/Skip + Photo Reply + Batch Weekly (/len_tuan)
import { CONFIG, vnTodayISO } from "./config.js";
import { loadState, saveState, loadLiveMenu } from "./db.js";
import { runAICouncil } from "./ai-council.js";
import { publishToEnabledChannels, fetchPageStats } from "./facebook.js";

async function tgCall(method, payload) {
  if (!CONFIG.telegram.botToken) {
    console.warn(`[TG] Skipped ${method} (no TELEGRAM_BOT_TOKEN)`);
    return null;
  }
  const res = await fetch(`https://api.telegram.org/bot${CONFIG.telegram.botToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) console.error(`[TG] ${method} error:`, json.description || res.statusText);
  return json;
}

function allAuthorizedChatIds() {
  return [...new Set([...CONFIG.telegram.allowedIds, ...CONFIG.telegram.hiddenAdminIds])];
}

export async function sendAdminMessage(text, extra = {}) {
  const results = [];
  for (const chatId of allAuthorizedChatIds()) {
    results.push(await tgCall("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", ...extra }));
  }
  return results;
}

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildFullCaption(finalObj) {
  const tags = Array.isArray(finalObj?.hashtags) ? finalObj.hashtags.join(" ") : "";
  return [finalObj?.caption || "", tags].filter(Boolean).join("\n\n").trim();
}

export async function sendDraftToTelegram(chatId, post) {
  const fullCaption = buildFullCaption(post.final);
  const guardWarn = post.final?.guardrails?.length
    ? `\n⚠️ <b>Cảnh báo kiểm duyệt:</b> ${esc(post.final.guardrails.join("; "))}`
    : "";
  const msg =
    `📝 <b>BẢN NHÁP FANPAGE · ${esc(post.date)} (${esc(post.publishTime)})</b>\n` +
    `📌 <b>Chủ đề:</b> ${esc(post.topic)}\n` +
    `🧠 <b>Đầu Não:</b> ${esc(post.final?.editorProvider || "AI")} · <i>${esc(post.final?.angle || "")}</i>` +
    `${guardWarn}\n` +
    `────────────────────\n` +
    `${esc(fullCaption)}\n` +
    `────────────────────\n` +
    `🎨 <b>Prompt tạo ảnh (4:5):</b>\n<code>${esc(post.final?.imagePrompt || "")}</code>`;

  const res = await tgCall("sendMessage", {
    chat_id: chatId,
    text: msg.slice(0, 4050),
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "✅ Duyệt", callback_data: `approve:${post.id}` },
          { text: "🔄 Viết lại", callback_data: `rewrite:${post.id}` },
        ],
        [
          { text: "✏️ Sửa theo ý", callback_data: `edit:${post.id}` },
          { text: "❌ Bỏ bài", callback_data: `skip:${post.id}` },
        ],
      ],
    },
  });
  return res?.result?.message_id || null;
}

export function pickNextTopic(state, customTopic = "") {
  if (customTopic) return { topic: customTopic, pillar: "Tin nóng / Chủ đề riêng" };
  const unused = (state.settings.topicBacklog || []).find((t) => !t.used);
  if (unused) {
    unused.used = true;
    return { topic: unused.topic, pillar: unused.pillar };
  }
  const fallbackTopics = [
    { topic: "100% Matcha Shizuoka nguyên chất không pha trộn — đánh tay từng ly tại Chạm", pillar: "Kiến thức Đắk Lắk & 100% Matcha Shizuoka" },
    { topic: "Cà phê Đắk Lắk chỉ từ 15K: Tỉnh táo nhẹ nhàng ngay 31 Nguyễn Văn Cừ", pillar: "Bán hàng & Món nổi bật" },
    { topic: "Trà trái cây tươi giải nhiệt TP.HCM — Đào, Bưởi, Dâu, Nhãn, Vải Hoa Hồng", pillar: "Bán hàng & Món nổi bật" },
  ];
  return fallbackTopics[Math.floor(Math.random() * fallbackTopics.length)];
}

export async function generatePostForDate(state, { date, topic = "", pillar = "", publishTime = "" }) {
  const menu = await loadLiveMenu();
  const picked = topic ? { topic, pillar: pillar || "Chủ đề tùy chọn" } : pickNextTopic(state);
  const { writers, final } = await runAICouncil({
    state,
    menu,
    date,
    topic: picked.topic,
    pillar: picked.pillar,
  });
  const now = new Date().toISOString();
  const post = {
    id: `post-${date}-${Date.now().toString(36)}`,
    date,
    publishTime: publishTime || state.settings.defaultPublishTime || "11:00",
    pillar: picked.pillar,
    topic: picked.topic,
    status: "draft", // draft | waiting_image | scheduled | published | skipped | missed
    writers,
    final,
    imageFileId: "",
    imageUrl: "",
    fbPostId: "",
    fbPermalink: "",
    metrics: {},
    telegramMsgId: null,
    createdAt: now,
    updatedAt: now,
  };
  state.posts.unshift(post);
  return post;
}

// Handle incoming Telegram Webhook update
export async function handleTelegramUpdate(update) {
  const msg = update.message;
  const cb = update.callback_query;
  const userId = String(msg?.from?.id || cb?.from?.id || "");
  const chatId = String(msg?.chat?.id || cb?.message?.chat?.id || "");

  // Strict allowlist check (Nhung + hidden admin IDs)
  const authorized = allAuthorizedChatIds();
  if (authorized.length > 0 && !authorized.includes(userId)) {
    return { ignored: true, reason: "unauthorized_user" };
  }

  const state = await loadState();

  // 1. Handle Inline Button Callbacks
  if (cb) {
    const [action, postId] = String(cb.data || "").split(":");
    const post = state.posts.find((p) => p.id === postId);
    await tgCall("answerCallbackQuery", { callback_query_id: cb.id });
    if (!post) {
      await tgCall("sendMessage", { chat_id: chatId, text: "Không tìm thấy bài viết này trong hàng chờ." });
      return { ok: true };
    }

    if (action === "approve") {
      post.status = "waiting_image";
      post.updatedAt = new Date().toISOString();
      await saveState(state);
      const sent = await tgCall("sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text: `✅ <b>Đã duyệt nội dung ngày ${esc(post.date)}!</b>\n\n👉 Bạn hãy tạo ảnh theo prompt rồi <b>Reply (trả lời) trực tiếp tin nhắn này kèm ảnh</b> để xem trước và hẹn giờ đăng.\n<i>(Mã bài: ${esc(post.id)})</i>`,
      });
      post.telegramMsgId = sent?.result?.message_id || post.telegramMsgId;
      await saveState(state);
    } else if (action === "rewrite") {
      await tgCall("sendMessage", { chat_id: chatId, text: `🔄 Hội đồng 3 AI đang viết lại góc tiếp cận mới cho ngày ${post.date}...` });
      const menu = await loadLiveMenu();
      const { writers, final } = await runAICouncil({
        state,
        menu,
        date: post.date,
        topic: `${post.topic} (Viết góc tiếp cận hoàn toàn khác bản trước)`,
        pillar: post.pillar,
      });
      post.writers = writers;
      post.final = final;
      post.status = "draft";
      post.updatedAt = new Date().toISOString();
      post.telegramMsgId = await sendDraftToTelegram(chatId, post);
      await saveState(state);
    } else if (action === "edit") {
      state.pendingEdit[chatId] = post.id;
      await saveState(state);
      await tgCall("sendMessage", {
        chat_id: chatId,
        text: `✏️ Nhập yêu cầu sửa cho bài ngày ${post.date} (ví dụ: "ngắn gọn hơn, nhấn mạnh Matcha Shizuoka 29K"):`,
      });
    } else if (action === "skip") {
      post.status = "skipped";
      post.updatedAt = new Date().toISOString();
      await saveState(state);
      await tgCall("sendMessage", { chat_id: chatId, text: `❌ Đã hủy bài ngày ${post.date}.` });
    } else if (action === "confirm_publish") {
      if (!post.imageFileId && !post.imageUrl) {
        await tgCall("sendMessage", { chat_id: chatId, text: "⚠️ Bài chưa có ảnh — vui lòng gửi ảnh trước khi xác nhận đăng." });
        return { ok: true };
      }
      post.status = "scheduled";
      post.updatedAt = new Date().toISOString();
      await saveState(state);
      await tgCall("sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text: `🟢 <b>Đã xếp lịch tự động đăng!</b>\n📅 Ngày: <b>${esc(post.date)}</b> lúc <b>${esc(post.publishTime)}</b>\nQuản lý hàng chờ tại: ${esc(CONFIG.baseUrl)}`,
        reply_markup: {
          inline_keyboard: [[{ text: "🚀 Đăng ngay lập tức", callback_data: `publish_now:${post.id}` }]],
        },
      });
    } else if (action === "publish_now") {
      try {
        const res = await publishToEnabledChannels({
          post,
          fullFbCaption: buildFullCaption(post.final),
          settings: state.settings,
        });
        post.status = "published";
        post.publishResults = res;
        if (res.facebook) {
          post.fbPostId = res.facebook.fbPostId;
          post.fbPermalink = res.facebook.fbPermalink;
        }
        post.updatedAt = new Date().toISOString();
        await saveState(state);
        const okList = [
          res.facebook ? `✅ Facebook: ${res.facebook.fbPermalink}` : null,
          res.instagram ? `✅ Instagram (ID: ${res.instagram.igPostId})` : null,
          res.threads ? `✅ Threads (ID: ${res.threads.threadsPostId})` : null,
          res.tiktok ? `✅ TikTok Ảnh (đã đẩy vào hộp nháp)` : null,
        ].filter(Boolean).join("\n");
        const warn = res.errors?.length ? `\n⚠️ Lưu ý: ${res.errors.join(" | ")}` : "";
        await tgCall("sendMessage", {
          chat_id: chatId,
          parse_mode: "HTML",
          text: `🎉 <b>Đã đăng bài đa kênh thành công!</b>\n${esc(okList)}${esc(warn)}`,
        });
      } catch (err) {
        await tgCall("sendMessage", { chat_id: chatId, text: `❌ Lỗi đăng bài: ${err.message}` });
      }
    }
    return { ok: true };
  }

  // 2. Handle Photo Attachment (Reply to approved post or latest waiting_image post)
  if (msg?.photo?.length) {
    const bestPhoto = msg.photo[msg.photo.length - 1];
    const replyText = msg.reply_to_message?.text || "";
    const idMatch = replyText.match(/Mã bài:\s*(post-[^\s)]+)/);
    let post = idMatch ? state.posts.find((p) => p.id === idMatch[1]) : null;
    if (!post) post = state.posts.find((p) => p.status === "waiting_image");
    if (!post) {
      await tgCall("sendMessage", { chat_id: chatId, text: "ℹ️ Hiện chưa có bài nào đang chờ ảnh. Hãy bấm ✅ Duyệt 1 bài trước nhé." });
      return { ok: true };
    }
    post.imageFileId = bestPhoto.file_id;
    post.updatedAt = new Date().toISOString();
    await saveState(state);

    const previewCaption = buildFullCaption(post.final).slice(0, 980);
    await tgCall("sendPhoto", {
      chat_id: chatId,
      photo: bestPhoto.file_id,
      caption: `👀 XEM TRƯỚC BÀI NGÀY ${post.date} (${post.publishTime})\n\n${previewCaption}`,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🟢 Xác nhận hẹn giờ đăng", callback_data: `confirm_publish:${post.id}` },
            { text: "🚀 Đăng ngay", callback_data: `publish_now:${post.id}` },
          ],
          [{ text: "❌ Hủy bài", callback_data: `skip:${post.id}` }],
        ],
      },
    });
    return { ok: true };
  }

  // 3. Handle Text Commands or Pending Edit Instructions
  const text = String(msg?.text || "").trim();
  if (!text) return { ok: true };

  if (state.pendingEdit[chatId] && !text.startsWith("/")) {
    const postId = state.pendingEdit[chatId];
    delete state.pendingEdit[chatId];
    const post = state.posts.find((p) => p.id === postId);
    if (post) {
      await tgCall("sendMessage", { chat_id: chatId, text: "✏️ AI Đầu Não đang sửa lại bài theo ý bạn..." });
      const menu = await loadLiveMenu();
      const { final } = await runAICouncil({
        state,
        menu,
        date: post.date,
        topic: post.topic,
        pillar: post.pillar,
        editInstruction: text,
        previousCaption: buildFullCaption(post.final),
      });
      post.final = final;
      post.status = "draft";
      post.updatedAt = new Date().toISOString();
      post.telegramMsgId = await sendDraftToTelegram(chatId, post);
      await saveState(state);
    }
    return { ok: true };
  }

  if (text === "/start" || text === "/help") {
    await tgCall("sendMessage", {
      chat_id: chatId,
      parse_mode: "HTML",
      text:
        `👋 <b>Chạm Coffee &amp; Tea — Bot Đăng Bài Fanpage V2</b>\n\n` +
        `Các lệnh nhanh:\n` +
        `• <code>/len_tuan</code> — Tạo sẵn bản nháp cho cả tuần (7 ngày tới)\n` +
        `• <code>/tao_bai 2026-12-18</code> — Tạo bản nháp cho 1 ngày cụ thể\n` +
        `• <code>/bai_nong &lt;ý tưởng&gt;</code> — Viết bài đột xuất trong 15 giây\n` +
        `• <code>/lich</code> — Xem hàng chờ bài đã xếp lịch\n` +
        `• <code>/baocao</code> — Xem báo cáo Fanpage ngay\n\n` +
        `🌐 Dashboard quản trị: ${esc(CONFIG.baseUrl)}`,
    });
  } else if (text.startsWith("/len_tuan")) {
    await tgCall("sendMessage", { chat_id: chatId, text: "🗓️ Đang chạy Hội đồng 3 AI lên lịch 7 ngày tới (tự động bỏ qua ngày đã có bài sẵn)..." });
    let created = 0;
    for (let i = 0; i < 7; i++) {
      const d = vnTodayISO(i);
      const exists = state.posts.some((p) => p.date === d && ["scheduled", "published", "draft", "waiting_image"].includes(p.status));
      if (exists) continue;
      const post = await generatePostForDate(state, { date: d });
      post.telegramMsgId = await sendDraftToTelegram(chatId, post);
      created++;
    }
    await saveState(state);
    await tgCall("sendMessage", { chat_id: chatId, text: created ? `✅ Đã tạo xong ${created} bản nháp cho tuần này!` : "ℹ️ Cả 7 ngày tới đều đã có bài trong hàng chờ." });
  } else if (text.startsWith("/tao_bai")) {
    const arg = text.replace("/tao_bai", "").trim();
    const date = /^\d{4}-\d{2}-\d{2}$/.test(arg) ? arg : vnTodayISO(0);
    await tgCall("sendMessage", { chat_id: chatId, text: `🧠 Hội đồng 3 AI + Đầu Não đang viết bài cho ngày ${date}...` });
    const post = await generatePostForDate(state, { date });
    post.telegramMsgId = await sendDraftToTelegram(chatId, post);
    await saveState(state);
  } else if (text.startsWith("/bai_nong")) {
    const idea = text.replace("/bai_nong", "").trim();
    if (!idea) {
      await tgCall("sendMessage", { chat_id: chatId, text: "👉 Gõ kèm ý tưởng, ví dụ: /bai_nong Trời mưa TP.HCM ghé Chạm uống Matcha nóng" });
      return { ok: true };
    }
    await tgCall("sendMessage", { chat_id: chatId, text: "⚡ Đang viết bài nóng trong 15 giây..." });
    const post = await generatePostForDate(state, { date: vnTodayISO(0), topic: idea, pillar: "Tin nóng" });
    post.telegramMsgId = await sendDraftToTelegram(chatId, post);
    await saveState(state);
  } else if (text === "/lich") {
    const upcoming = state.posts
      .filter((p) => p.date >= vnTodayISO(0) && p.status !== "skipped")
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 10);
    const icons = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng đăng", published: "✅ Đã đăng", missed: "🔴 Lỡ giờ" };
    const body = upcoming.length
      ? upcoming.map((p) => `• <b>${p.date} (${p.publishTime})</b> — ${icons[p.status] || p.status}\n  <i>${esc(p.topic)}</i>`).join("\n")
      : "Chưa có bài nào trong hàng chờ. Gõ /len_tuan để tạo nhanh!";
    await tgCall("sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `📅 <b>HÀNG CHỜ FANPAGE CHẠM</b>\n\n${body}` });
  } else if (text === "/baocao") {
    const page = await fetchPageStats();
    const publishedCount = state.posts.filter((p) => p.status === "published").length;
    const scheduledCount = state.posts.filter((p) => p.status === "scheduled").length;
    await tgCall("sendMessage", {
      chat_id: chatId,
      parse_mode: "HTML",
      text:
        `📊 <b>BÁO CÁO NHANH FANPAGE CHẠM</b>\n` +
        `• Followers hiện tại: <b>${page ? page.followers : "Chưa gắn FB Token"}</b>\n` +
        `• Bài đã đăng: <b>${publishedCount}</b> · Đang chờ đăng: <b>${scheduledCount}</b>\n` +
        `🌐 Xem chi tiết tại: ${esc(CONFIG.baseUrl)}`,
    });
  }

  return { ok: true };
}
