// Cloudflare Worker — Chạm Coffee & Tea Fanpage AI Bot & Dashboard (https://bot.cham.info.vn)
// Bindings: env.DB (D1 cham-budget-db), env.AI (Workers AI)
// Secrets: GEMINI_API_KEY, GROQ_API_KEY, NVIDIA_API_KEY, OPENROUTER_API_KEY,
//          TELEGRAM_BOT_TOKEN, TELEGRAM_ALLOWED_IDS, TELEGRAM_HIDDEN_ADMIN_IDS, TELEGRAM_WEBHOOK_SECRET,
//          ADMIN_NHUNG_PASSWORD, ADMIN_DUC_PASSWORD, SESSION_SECRET
import { DASHBOARD_HTML } from "./dashboard-html.js";

const FB_GRAPH = "https://graph.facebook.com/v21.0";
const THREADS_GRAPH = "https://graph.threads.net/v1.0";

const CHAM_BRAND = {
  name: "Chạm Coffee & Tea",
  address: "31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM",
  hotline: "0777 447 110",
  zaloUrl: "https://zalo.me/0777447110",
  website: "cham.info.vn",
  hours: "07:00 – 22:00 (Thứ 2 – Chủ Nhật)",
  tagline: "Sống là Chạm.",
  taglineExt1: "Sống là Chạm — Chạm hương nguyên bản, chạm khoảng bình an.",
  taglineExt2: "Sống là Chạm — Chạm vị đậm, chậm nhịp yên.",
  positioning: "Paris / Seoul High-Fashion Boutique Minimalism — tinh tế, thời trang, tối giản, thủ công, tĩnh tại.",
  story: "Chạm Coffee & Tea kết nối hai dòng nguyên liệu chuẩn mực: hạt cà phê rang thủ công từ vùng đất đỏ Đắk Lắk đậm đà, sạch vị; và 100% bột Matcha Shizuoka Nhật Bản nguyên chất (không pha trộn matcha khác), đánh tay bằng chổi Chasen cho từng ly để giữ trọn sắc xanh ngọc và hậu ngọt umami thanh tao.",
  palette: "Chạm Ocean Blue (#0B4F8A), Matcha Mist (#DCE6C9), Ink Black (#111315), Pure White (#FFFFFF), Sea Mist (#F5F7FA)",
  audience: "Khách hàng 20–38 tuổi có gu tối giản & hiện đại tại P. Chợ Quán, TP.HCM: sinh viên ĐH Sư Phạm, KHTN, ĐH Sài Gòn, dân văn phòng và giới sáng tạo.",
  coffeeKey: "Hạt cà phê rang thủ công Đắk Lắk (Tây Nguyên) đậm đà, sạch vị",
  matchaKey: "100% Matcha Shizuoka Nhật Bản nguyên chất — Không pha trộn matcha khác",
  forbiddenTerms: ["Cầu Đất", "cầu đất", "Coffee Kem Muối", "coffee kem muối", "cà phê kem muối"],
};

const FALLBACK_MENU = [
  { name: "Coffee Đen Đá", group: "Cà phê", sellPrice: 15000, sellPriceM: 18000, sellPriceL: 22000 },
  { name: "Coffee Sữa Đá", group: "Cà phê", sellPrice: 18000, sellPriceM: 22000, sellPriceL: 27000 },
  { name: "Bạc xỉu", group: "Cà phê", sellPrice: 20000, sellPriceM: 25000, sellPriceL: 30000 },
  { name: "Trà đào", group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà bưởi", group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà dâu", group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà nhãn", group: "Trà trái cây", sellPrice: 25000, sellPriceM: 32000, sellPriceL: 38000 },
  { name: "Trà vải hoa hồng", group: "Trà trái cây", sellPrice: 25000, sellPriceM: 32000, sellPriceL: 38000 },
  { name: "Hồng trà sữa", group: "Trà sữa", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà sữa chuối", group: "Trà sữa", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Sữa chuối", group: "Sữa & Cacao", sellPrice: 29000, sellPriceM: 36000, sellPriceL: 44000 },
  { name: "Sữa tươi bơ", group: "Sữa & Cacao", sellPrice: 29000, sellPriceM: 35000, sellPriceL: 42000 },
  { name: "Sữa tươi cacao", group: "Sữa & Cacao", sellPrice: 29000, sellPriceM: 35000, sellPriceL: 42000 },
  { name: "Sữa tươi oreo phô mai dằm", group: "Sữa & Cacao", sellPrice: 32000, sellPriceM: 38000, sellPriceL: 45000 },
  { name: "Matcha latte", group: "Matcha", sellPrice: 29000, sellPriceM: 35000, sellPriceL: 45000 },
  { name: "Matcha latte chuối", group: "Matcha", sellPrice: 32000, sellPriceM: 39000, sellPriceL: 49000 },
];

const FULL_BRAND_GUIDELINE_V2 = [
  "1. KHÍ CHẤT THƯƠNG HIỆU (BRAND DNA): Tối giản, thời thượng kiểu boutique café Paris/Seoul ('Điểm Chạm') nhưng gần gũi, chân thành, ấm áp như một người bạn có gu ở Sài Gòn; xưng 'Chạm' – 'bạn'.",
  "2. PHONG CÁCH VIẾT XU HƯỚNG, HỢP THỜI 2026: Bắt nhịp đời sống thật của Gen Z & dân văn phòng TP.HCM (kẹt xe Nguyễn Văn Cừ, chạy deadline chiều, ôn thi, thèm đồ ngon giá hợp lý). Dùng mở bài dừng lướt theo kiểu POV / insight đánh trúng tim đen / câu mở ngắn bất ngờ.",
  "3. NHỊP VĂN & TRÌNH BÀY: Độ dài 150–230 chữ, chia 4–6 đoạn ngắn có khoảng trắng xuống dòng thoáng mắt trên điện thoại (vibe Threads / editorial hiện đại). Đan xen câu ngắn 5–10 chữ tạo nhịp đọc cuốn, không viết 1 cục dài hay liệt kê giá như tờ rơi.",
  "4. SHOW DON'T SELL (KỂ VỊ, ĐỪNG RAO HÀNG): Miêu tả cảm giác thật (ngụm cà phê Đắk Lắk rang thủ công đậm sạch vị, lớp sữa tươi Dalat Milk béo êm, sắc xanh ngọc từ 100% Matcha Shizuoka nguyên chất đánh tay chổi Chasen hậu ngọt umami không chát gắt). Chỉ lồng giá 1–2 món tiêu biểu thật tự nhiên, không nhồi cả menu.",
  "5. KEY BẮT BUỘC: Khi nói về Matcha phải nhấn rõ '100% Matcha Shizuoka nguyên chất — không pha trộn matcha khác'. Khi nói về Cà phê chỉ dùng nguồn nguyên liệu Đắk Lắk (Tây Nguyên).",
  "6. CHỐNG VĂN MẪU AI: Tuyệt đối không viết câu sáo rỗng ('không chỉ là X mà còn là Y', 'đừng bỏ lỡ', 'hãy đến và trải nghiệm', 'bùng nổ vị giác', 'siêu phẩm'). Tối đa 2–3 emoji tinh tế. Kết bài bằng CTA tự nhiên (hỏi gu chọn món, rủ ghé 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM hoặc đặt Zalo 0777 447 110)."
].join("\n");

const DEFAULT_SAMPLES_V2 = [
  "POV: 2h15 chiều ở Nguyễn Văn Cừ, file Excel vẫn còn nửa trang mà mắt đã bắt đầu xin nghỉ phép.\n\nLúc này không cần triết lý lớn đâu — chỉ cần một ly Bạc Xỉu lạnh buốt tay.\n\nLớp sữa tươi Dalat Milk béo dịu đi trước, cà phê rang thủ công Đắk Lắk đậm thơm theo sau, tỉnh táo vừa đủ mà không bị say gắt. Size S chỉ 20K, Size M 25K — đủ gọn cho một buổi chiều nhẹ đầu.\n\nChiều nay team văn phòng hay team chạy deadline uống món nào? Nhắn Zalo 0777 447 110 để Chạm pha sẵn, ghé 31 Nguyễn Văn Cừ lấy đi cho kịp nhịp nha.\n\nSống là Chạm — Chạm vị đậm, chậm nhịp yên.",
  "Nhiều bạn ghé Chạm hay hỏi: sao ly Matcha Latte ở đây màu xanh ngọc đẹp mà uống êm, không bị chát cổ?\n\nCâu trả lời nằm ở đúng 1 nguyên tắc Chạm giữ từ ngày đầu: 100% Matcha Shizuoka Nhật Bản nguyên chất — không pha trộn matcha khác.\n\nMỗi ly đều được đánh tay trực tiếp bằng chổi Chasen để giữ trọn lớp bọt mịn và hậu ngọt umami thanh tao, quyện cùng sữa tươi lạnh. Một ly 29K (Size S) hoặc 35K (Size M) nhưng cảm giác uống vào thực sự khác biệt.\n\nNếu bạn đang tìm một điểm dừng tinh gọn giữa TP.HCM để thưởng trọn vị matcha thật, ghé Chạm tại 31 Nguyễn Văn Cừ nha. Mở cửa 07:00 – 22:00 mỗi ngày."
];

const DEFAULT_SETTINGS = {
  guidelineVersion: 2,
  botPaused: true,
  draftTime: "07:30",
  reportTime: "09:00",
  defaultPublishTime: "11:00",
  providerOrder: ["gemini", "groq", "nvidia", "openrouter", "cloudflare"],
  enabledProviders: { gemini: true, groq: true, nvidia: true, openrouter: true, cloudflare: true },
  channels: {
    facebook: { enabled: true, pageId: "", pageAccessToken: "" },
    instagram: { enabled: false, userId: "" },
    threads: { enabled: false, userId: "", accessToken: "" },
    tiktok: { enabled: false, accessToken: "" },
  },
  guideline: FULL_BRAND_GUIDELINE_V2,
  samplePosts: DEFAULT_SAMPLES_V2,
  topicBacklog: [
    { topic: "Vì sao Chạm chọn 100% Matcha Shizuoka không pha trộn dù giá vốn cao hơn?", pillar: "Kiến thức Đắk Lắk & 100% Matcha Shizuoka", used: false },
    { topic: "Cà phê Đắk Lắk chỉ từ 15K: Gu sáng nhanh gọn cho dân văn phòng & sinh viên TP.HCM", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Trưa nóng Sài Gòn: Chọn Trà Bưởi thanh mát hay Trà Vải Hoa Hồng thơm dịu?", pillar: "Tương tác & Đời sống Sài Gòn – TP.HCM", used: false },
    { topic: "Sữa Tươi Bơ foam sánh mịn — món best-seller cho buổi chiều cần nạp năng lượng", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Hậu trường đánh tay Matcha Shizuoka bằng chổi Chasen cho từng ly tại Chạm", pillar: "Kiến thức Đắk Lắk & 100% Matcha Shizuoka", used: false },
    { topic: "Team béo ngậy không thể bỏ qua: Sữa tươi Oreo Phô Mai Dằm & Trà Sữa Chuối", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Chủ Nhật chậm nhịp: Ngồi Chạm làm ly Matcha Latte Chuối 2 tầng cực êm", pillar: "Tương tác & Đời sống Sài Gòn – TP.HCM", used: false }
  ],
};

function vnTodayISO(env, addDays = 0) {
  const off = Number(env.TIMEZONE_OFFSET_HOURS || 7);
  return new Date(Date.now() + off * 3600000 + addDays * 86400000).toISOString().slice(0, 10);
}
function vnNowHM(env) {
  const off = Number(env.TIMEZONE_OFFSET_HOURS || 7);
  return new Date(Date.now() + off * 3600000).toISOString().slice(11, 16);
}
function escHtml(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}

// ===== WEB CRYPTO SESSION AUTH =====
function b64u(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64uDecode(str) {
  const pad = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  return atob(pad);
}
async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return b64u(new Uint8Array(sig));
}
async function signSession(env, userObj) {
  const payload = b64u(new TextEncoder().encode(JSON.stringify({ ...userObj, exp: Date.now() + 7 * 86400000 })));
  const sig = await hmacSign(env.SESSION_SECRET || "cham-bot-secret", payload);
  return `${payload}.${sig}`;
}
async function verifySession(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const m = cookie.match(/cham_bot_sess=([^;]+)/);
  if (!m) return null;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig) return null;
  const expected = await hmacSign(env.SESSION_SECRET || "cham-bot-secret", payload);
  if (sig !== expected) return null;
  try {
    const obj = JSON.parse(b64uDecode(payload));
    return obj.exp > Date.now() ? obj : null;
  } catch (_) { return null; }
}

// ===== D1 PERSISTENCE (cham-budget-db) =====
async function ensureTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS social_bot_state (key TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)").run();
}
function emptyState() {
  return { settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), posts: [], apiStats: {}, pendingEdit: {} };
}
async function loadState(env) {
  await ensureTable(env.DB);
  const row = await env.DB.prepare("SELECT payload FROM social_bot_state WHERE key = 'main'").first();
  if (!row?.payload) return emptyState();
  try {
    const p = JSON.parse(row.payload);
    const mergedSettings = {
      ...DEFAULT_SETTINGS,
      ...(p.settings || {}),
      channels: {
        facebook: { ...DEFAULT_SETTINGS.channels.facebook, ...(p.settings?.channels?.facebook || {}) },
        instagram: { ...DEFAULT_SETTINGS.channels.instagram, ...(p.settings?.channels?.instagram || {}) },
        threads: { ...DEFAULT_SETTINGS.channels.threads, ...(p.settings?.channels?.threads || {}) },
        tiktok: { ...DEFAULT_SETTINGS.channels.tiktok, ...(p.settings?.channels?.tiktok || {}) },
      },
    };
    // Auto-upgrade legacy v1 guideline/samples in D1 to full Brand Guidelines V2 (trendy 2026)
    if ((Number(mergedSettings.guidelineVersion) || 1) < 2) {
      mergedSettings.guidelineVersion = 2;
      mergedSettings.guideline = FULL_BRAND_GUIDELINE_V2;
      mergedSettings.samplePosts = DEFAULT_SAMPLES_V2;
    }
    return { ...emptyState(), ...p, settings: mergedSettings };
  } catch (_) { return emptyState(); }
}
async function saveState(env, state) {
  await ensureTable(env.DB);
  await env.DB.prepare(
    "INSERT INTO social_bot_state (key, payload, updated_at) VALUES ('main', ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP"
  ).bind(JSON.stringify(state)).run();
}
async function loadLiveMenu(env) {
  try {
    const row = await env.DB.prepare("SELECT payload FROM costing_state WHERE key = 'main'").first();
    if (row?.payload) {
      const data = JSON.parse(row.payload);
      if (Array.isArray(data.recipes) && data.recipes.length) {
        return data.recipes.map((r) => ({
          name: r.name, group: r.group || "Khác",
          sellPrice: Number(r.sellPrice) || 0, sellPriceM: Number(r.sellPriceM) || 0, sellPriceL: Number(r.sellPriceL) || 0,
        }));
      }
    }
  } catch (_) {}
  return FALLBACK_MENU;
}
function recordApiCall(env, state, provider, ok, err = "") {
  const day = vnTodayISO(env, 0);
  if (!state.apiStats[day]) state.apiStats[day] = {};
  if (!state.apiStats[day][provider]) state.apiStats[day][provider] = { ok: 0, err: 0, lastError: "" };
  if (ok) { state.apiStats[day][provider].ok += 1; state.apiStats[day][provider].lastError = ""; }
  else { state.apiStats[day][provider].err += 1; state.apiStats[day][provider].lastError = String(err).slice(0, 240); }
}

// ===== 5 FREE AI PROVIDERS + COUNCIL ENGINE =====
function getProviderAvailability(env, settings) {
  const labels = {
    gemini: "Google AI Studio (Gemini 3 / 4 Flash)",
    groq: "Groq (GPT-OSS-120B / Qwen3.8)",
    nvidia: "NVIDIA NIM Free (Qwen4-35B / Nemotron)",
    openrouter: "OpenRouter Free (Auto-Router)",
    cloudflare: "Cloudflare Workers AI (Llama 3.3 70B)",
  };
  const configured = {
    gemini: Boolean(env.GEMINI_API_KEY),
    groq: Boolean(env.GROQ_API_KEY),
    nvidia: Boolean(env.NVIDIA_API_KEY),
    openrouter: Boolean(env.OPENROUTER_API_KEY),
    cloudflare: Boolean(env.AI),
  };
  const order = settings?.providerOrder || ["gemini", "groq", "nvidia", "openrouter", "cloudflare"];
  const enabled = settings?.enabledProviders || { gemini: true, groq: true, nvidia: true, openrouter: true, cloudflare: true };
  return order.map((id) => ({ id, label: labels[id] || id, configured: configured[id], enabled: Boolean(enabled[id]), ready: configured[id] && Boolean(enabled[id]) }));
}

async function callOpenAICompat(endpoint, apiKey, model, sys, usr, extraHeaders = {}, extraBody = {}) {
  const res = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(14000),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify({
      model,
      temperature: 0.82,
      max_tokens: 2600,
      messages: [{ role: "system", content: sys }, { role: "user", content: usr }],
      ...extraBody,
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${j.error?.message || j.detail || res.statusText}`);
  const msg = j.choices?.[0]?.message || {};
  const txt = String(msg.content || "").trim();
  if (!txt) throw new Error("Empty content (reasoning model exhausted tokens)");
  return txt;
}

async function invokeProvider(env, id, sys, usr, thinking = false) {
  if (id === "gemini") {
    const models = String(env.GEMINI_MODEL || "gemini-3-flash-preview,gemini-3.5-flash-lite,gemini-4-hydrogen").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
          method: "POST",
          signal: AbortSignal.timeout(14000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: usr }] }], generationConfig: { temperature: thinking ? 0.72 : 0.85, maxOutputTokens: 2400 } }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(`Gemini(${m}) ${res.status}: ${j.error?.message || res.statusText}`);
        const txt = (j.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("\n").trim();
        if (txt) return txt;
        throw new Error(`Gemini(${m}) empty output`);
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("Gemini failed");
  }
  if (id === "groq") {
    const models = String(env.GROQ_MODEL || "openai/gpt-oss-120b,qwen/qwen3.8-27b").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try { return await callOpenAICompat("https://api.groq.com/openai/v1/chat/completions", env.GROQ_API_KEY, m, sys, usr); }
      catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("Groq failed");
  }
  if (id === "nvidia") {
    const models = String(env.NVIDIA_MODEL || "qwen/qwen4-35b-a3b,nvidia/nemotron-3.5-super-vl-120b-a12b").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try {
        return await callOpenAICompat(
          "https://integrate.api.nvidia.com/v1/chat/completions",
          env.NVIDIA_API_KEY,
          m,
          sys,
          usr,
          {},
          { chat_template_kwargs: { enable_thinking: false }, max_tokens: 2400 }
        );
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("NVIDIA failed");
  }
  if (id === "openrouter") {
    const models = String(env.OPENROUTER_MODEL || "openrouter/free").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try {
        return await callOpenAICompat(
          "https://openrouter.ai/api/v1/chat/completions",
          env.OPENROUTER_API_KEY,
          m,
          sys,
          usr,
          { "HTTP-Referer": env.APP_BASE_URL || "https://bot.cham.info.vn", "X-Title": "Cham Bot" },
          { max_tokens: 3600, reasoning: { effort: "low", exclude: true } }
        );
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("OpenRouter failed");
  }
  if (id === "cloudflare") {
    if (!env.AI) throw new Error("Workers AI binding not configured");
    const out = await env.AI.run(env.CF_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: [{ role: "system", content: sys }, { role: "user", content: usr }],
      max_tokens: 2000,
    });
    const txt = (out?.response || "").trim();
    if (!txt) throw new Error("Workers AI empty");
    return txt;
  }
  throw new Error(`Unknown provider ${id}`);
}

async function callWithFallback(env, state, preferred, sys, usr, thinking = false) {
  const avail = getProviderAvailability(env, state.settings).filter((p) => p.ready);
  const availIds = avail.map((p) => p.id);
  const queue = [...new Set([...preferred.filter((id) => availIds.includes(id)), ...availIds])];
  if (!queue.length) throw new Error("Chưa có AI provider nào sẵn sàng.");
  const errs = [];
  for (const id of queue) {
    try {
      const text = await invokeProvider(env, id, sys, usr, thinking);
      recordApiCall(env, state, id, true);
      const label = avail.find((p) => p.id === id)?.label || id;
      return { provider: id, label, text };
    } catch (e) {
      recordApiCall(env, state, id, false, e.message);
      errs.push(`${id}: ${e.message}`);
    }
  }
  throw new Error(errs.join(" | "));
}

function stripJson(text) {
  const s = String(text || "").trim();
  const f = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (f) return f[1].trim();
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  return a !== -1 && b > a ? s.slice(a, b + 1) : s;
}
function sanitizeCopy(text) {
  return String(text || "")
    .replace(/\s*\(\s*(?:CẤM|cấm|không dùng|lưu ý)[^)]*\)/gi, "")
    .replace(/Cầu Đất/gi, "Đắk Lắk")
    .replace(/Coffee Kem Muối|cà phê kem muối/gi, "Bạc Xỉu")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
function checkGuardrails(text) {
  const issues = [];
  const lower = String(text || "").toLowerCase();
  for (const bad of CHAM_BRAND.forbiddenTerms) if (lower.includes(bad.toLowerCase())) issues.push(`Từ cấm: "${bad}"`);
  for (const t of ["không chỉ là", "mà còn là", "đừng bỏ lỡ", "hãy đến và trải nghiệm", "bùng nổ vị giác", "siêu phẩm"]) if (lower.includes(t)) issues.push(`Văn AI: "${t}"`);
  return issues;
}
function parseFinal(raw, topic) {
  try {
    const o = JSON.parse(stripJson(raw));
    const cleanCap = sanitizeCopy(o.caption || raw);
    return {
      title: sanitizeCopy(o.title || topic),
      caption: cleanCap,
      igCaption: sanitizeCopy(o.igCaption || cleanCap),
      threadsCaption: sanitizeCopy(o.threadsCaption || o.title || cleanCap).slice(0, 480),
      tiktokCaption: sanitizeCopy(o.tiktokCaption || o.title || cleanCap),
      hashtags: Array.isArray(o.hashtags) ? o.hashtags.map(String) : ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: sanitizeCopy(o.cta || "Ghé Chạm tại 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM · Zalo 0777 447 110."),
      imagePrompt: String(o.imagePrompt || "Minimalist 4:5 editorial beverage photography for Cham Coffee & Tea, clear cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A & Matcha Mist #DCE6C9.").trim(),
      angle: sanitizeCopy(o.contentAngle || o.angle || "Tổng hợp từ Hội đồng AI"),
    };
  } catch (_) {
    const cleanCap = sanitizeCopy(raw);
    return {
      title: topic, caption: cleanCap, igCaption: cleanCap,
      threadsCaption: sanitizeCopy(topic).slice(0, 480), tiktokCaption: sanitizeCopy(topic),
      hashtags: ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: "Ghé Chạm 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM · Zalo 0777 447 110.",
      imagePrompt: "Minimalist 4:5 editorial beverage photography for Cham Coffee & Tea, clear cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A & Matcha Mist #DCE6C9.",
      angle: "Biên tập trực tiếp",
    };
  }
}

async function runAICouncil(env, { state, menu, date, topic, pillar, editInstruction = "", previousCaption = "" }) {
  const menuTxt = menu.map((m) => `- ${m.name} (${m.group}): S ${Math.round(m.sellPrice / 1000)}K · M ${Math.round(m.sellPriceM / 1000)}K · L ${Math.round(m.sellPriceL / 1000)}K`).join("\n");
  const recent = (state.posts || []).slice(0, 30).map((p) => `- ${p.date}: ${p.topic}`).join("\n") || "(Chưa có bài cũ)";
  const brandBlock = `HỒ SƠ THƯƠNG HIỆU CHÍNH THỨC — ${CHAM_BRAND.name.toUpperCase()} (BRAND GUIDELINES):
- Tên & Địa chỉ: ${CHAM_BRAND.name} · ${CHAM_BRAND.address} · Hotline/Zalo: ${CHAM_BRAND.hotline} · ${CHAM_BRAND.website} · Mở cửa: ${CHAM_BRAND.hours}
- Định vị thẩm mỹ: ${CHAM_BRAND.positioning}
- Hệ màu thương hiệu (dùng cho mô tả ảnh): ${CHAM_BRAND.palette}
- Tagline chính: "${CHAM_BRAND.tagline}" | Mở rộng: "${CHAM_BRAND.taglineExt1}" / "${CHAM_BRAND.taglineExt2}"
- Câu chuyện thương hiệu: ${CHAM_BRAND.story}
- Nguồn Cà phê duy nhất: ${CHAM_BRAND.coffeeKey}
- Key Matcha bắt buộc: ${CHAM_BRAND.matchaKey}
- Khách hàng mục tiêu: ${CHAM_BRAND.audience}
- Menu 16 món hiện tại (Size S 360ml / M 500ml / L 700ml; Topping +5K, Phô mai tươi +7K):
${menuTxt}

GUIDELINE GIỌNG VĂN & PHONG CÁCH XU HƯỚNG 2026:
${state.settings.guideline}

BÀI MẪU CHUẨN GIỌNG CHẠM (HỌC NHỊP VĂN & CÁCH XUỐNG DÒNG):
${(state.settings.samplePosts || []).join("\n---\n")}

30 BÀI GẦN NHẤT (TRÁNH TRÙNG Ý):
${recent}`;

  if (editInstruction && previousCaption) {
    const sys = `Bạn là Tổng Biên Tập sáng tạo của ${CHAM_BRAND.name}. Sửa bài viết theo đúng yêu cầu của chủ quán, giữ nguyên độ cuốn, nhịp xuống dòng thoáng mắt hợp xu hướng 2026 và tuyệt đối không viết ghi chú nội bộ hay ngoặc đơn quy tắc vào nội dung bài.
Trả về ĐÚNG 1 JSON thuần: {"title":"...","caption":"...","igCaption":"...","threadsCaption":"...","tiktokCaption":"...","hashtags":["#ChamCoffeeAndTea","#SongLaCham","#Quan5"],"cta":"...","imagePrompt":"...","contentAngle":"Chỉnh sửa theo yêu cầu"}`;
    const out = await callWithFallback(env, state, ["gemini", "groq", "nvidia", "openrouter", "cloudflare"], sys, `${brandBlock}\n\nBÀI CŨ:\n${previousCaption}\n\nYÊU CẦU SỬA:\n${editInstruction}`, true);
    const fin = parseFinal(out.text, topic);
    fin.editorProvider = out.label;
    fin.guardrails = checkGuardrails(fin.caption);
    return { writers: [], final: fin };
  }

  const specs = [
    {
      role: "Writer 1 · Xu hướng & POV Đời Thật",
      preferred: ["gemini", "nvidia", "groq", "openrouter", "cloudflare"],
      angle: "Viết theo phong cách XU HƯỚNG 2026 kiểu Threads/Facebook Gen Z có gu: mở bài bằng 1 tình huống POV đời thật cực trúng tim đen ở P. Chợ Quán, TP.HCM (chạy deadline, nắng trưa, thèm vị thật), nhịp câu gãy gọn, xuống dòng thoáng mắt, tự nhiên và cuốn hút.",
    },
    {
      role: "Writer 2 · Hook Sắc & Kéo Tương Tác",
      preferred: ["groq", "gemini", "nvidia", "openrouter", "cloudflare"],
      angle: "Viết kiểu EDITORIAL HIỆN ĐẠI: 2 dòng đầu tạo tò mò dừng lướt ngay lập tức, kể đúng nỗi lòng người đi làm/sinh viên, lồng nhẹ giá 1–2 món chủ đạo (không liệt kê bảng giá) và chốt bằng CTA hỏi gu hoặc rủ ghé quán/Zalo tự nhiên.",
    },
    {
      role: "Writer 3 · Thủ Công & Gu Nguyên Bản",
      preferred: ["nvidia", "openrouter", "cloudflare", "groq", "gemini"],
      angle: "Viết theo góc nhìn BARISTA CÓ GU (Paris/Seoul boutique vibe): tập trung cảm giác vị giác chân thật của cà phê thủ công Đắk Lắk và 100% Matcha Shizuoka đánh tay chổi Chasen, tinh giản, sang trọng nhưng gần gũi.",
    },
  ];

  const writers = await Promise.all(specs.map(async (w) => {
    const sys = `Bạn là Senior Social Copywriter cho ${CHAM_BRAND.name}. ${w.angle}
QUY TẮC NGẦM (KHÔNG BAO GIỜ viết lời nhắc quy tắc hay ngoặc đơn ghi chú vào bài):
- Độ dài 150–220 chữ, chia 4–5 đoạn ngắn có dòng trống giữa các đoạn.
- Nguồn cà phê duy nhất của quán là Đắk Lắk (Tây Nguyên). Chỉ nhắc các món có trong menu 16 món.
- Tránh hoàn toàn văn mẫu AI sáo rỗng. Chỉ trả về đúng nội dung bài viết tiếng Việt hoàn chỉnh.`;
    try {
      const out = await callWithFallback(env, state, w.preferred, sys, `${brandBlock}\n\nNGÀY: ${date}\nNHÓM: ${pillar}\nCHỦ ĐỀ: ${topic}`);
      return { role: w.role, provider: out.label, draft: sanitizeCopy(out.text), ok: true };
    } catch (e) { return { role: w.role, provider: "Lỗi", draft: "", ok: false, error: e.message }; }
  }));

  const valid = writers.filter((w) => w.ok && w.draft);
  if (!valid.length) throw new Error(writers.map((w) => `${w.role}: ${w.error}`).join(" | "));

  const draftsBlock = valid.map((w, i) => `=== BẢN ${i + 1} (${w.role} — ${w.provider}) ===\n${w.draft}`).join("\n\n");
  const edSys = `Bạn là AI ĐẦU NÃO (Creative Director & Tổng Biên Tập) của ${CHAM_BRAND.name}.
NHIỆM VỤ BẮT BUỘC:
1. Đọc kỹ 3 bản nháp bên dưới → CHẮT LỌC những câu hook đắt nhất, chi tiết đời sống có hồn nhất và câu chuyện nguyên liệu hay nhất từ cả 3 bản để biên tập thành **1 BÀI FINAL XUẤT SẮC, HỢP XU HƯỚNG 2026**.
2. TUYỆT ĐỐI KHÔNG tóm tắt cộc lốc thành 2–3 dòng! Bài \`caption\` Facebook PHẢI dài **150–230 chữ**, chia **4–6 đoạn ngắn cách nhau bằng \`\\n\\n\`** cho thoáng mắt trên điện thoại, đọc tự nhiên như người thật có gu viết.
3. TUYỆT ĐỐI KHÔNG chép bất kỳ ghi chú nội bộ hay cụm kiểu "(CẤM ...)" vào bài. Chỉ viết thông tin chính xác từ Brand Guidelines & Menu 16 món (Cà phê Đắk Lắk, 100% Matcha Shizuoka nguyên chất không pha trộn). Không nhồi cả bảng giá, chỉ nhắc tự nhiên 1–2 món đúng chủ đề.
4. \`imagePrompt\` (tiếng Anh, tỷ lệ 4:5): PHẢI mô tả ĐÚNG MÓN CHÍNH của bài viết (bài về cà phê thì chụp ly cà phê, bài về matcha thì chụp ly matcha!), ly nhựa trong **NẮP BẰNG (flat lid, strictly NO dome lid)**, thẩm mỹ tối giản Paris/Seoul boutique, điểm nhấn màu Chạm Ocean Blue (#0B4F8A) & Matcha Mist (#DCE6C9).
5. \`contentAngle\`: Tóm tắt góc tiếp cận nội dung bằng tiếng Việt (VD: "POV sáng vội TP.HCM + cà phê Đắk Lắk 15K") — KHÔNG ghi góc máy ảnh vào đây!

Trả về DUY NHẤT 1 JSON hợp lệ (không thêm chữ ngoài JSON):
{"title":"Tiêu đề ngắn gọn","caption":"Bài Facebook 150-230 chữ chia 4-6 đoạn bằng \\n\\n","igCaption":"Phiên bản Instagram gọn, aesthetic, có xuống dòng","threadsCaption":"Phiên bản Threads dưới 400 ký tự, bắt trend, như câu nói thật","tiktokCaption":"Caption TikTok ngắn có hook hỏi ý kiến","hashtags":["#ChamCoffeeAndTea","#SongLaCham","#Quan5"],"cta":"Lời kêu gọi ghé quán / Zalo","imagePrompt":"English 4:5 editorial photo prompt matching the EXACT drink in caption, clear cup with flat lid (no dome lid)...","contentAngle":"Góc nội dung bằng tiếng Việt"}`;

  const edOut = await callWithFallback(env, state, ["gemini", "groq", "nvidia", "openrouter", "cloudflare"], edSys, `${brandBlock}\n\nNGÀY: ${date}\nCHỦ ĐỀ: ${topic}\n\n${draftsBlock}`, true);
  const fin = parseFinal(edOut.text, topic);
  fin.editorProvider = edOut.label;
  fin.guardrails = checkGuardrails(fin.caption);
  return { writers, final: fin };
}

// ===== MULTI-PLATFORM PUBLISHER =====
function buildFullCaption(fin) {
  const tags = Array.isArray(fin?.hashtags) ? fin.hashtags.join(" ") : "";
  return [fin?.caption || "", tags].filter(Boolean).join("\n\n").trim();
}
async function getTgFileUrl(env, fileId) {
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/getFile?file_id=${encodeURIComponent(fileId)}`);
  const j = await r.json();
  if (!j.ok || !j.result?.file_path) throw new Error("Telegram getFile failed");
  return { fileUrl: `https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${j.result.file_path}`, fileName: j.result.file_path.split("/").pop() || "cham.jpg" };
}
async function publishMulti(env, post, settings) {
  const ch = settings?.channels || {};
  const fbPageId = ch.facebook?.pageId || env.FB_PAGE_ID || "";
  const fbToken = ch.facebook?.pageAccessToken || env.FB_PAGE_ACCESS_TOKEN || "";
  const fullFb = buildFullCaption(post.final);
  let pubImgUrl = post.imageUrl || "";
  let tgFile = null;
  if (post.imageFileId) {
    tgFile = await getTgFileUrl(env, post.imageFileId);
    if (!pubImgUrl) pubImgUrl = tgFile.fileUrl;
  }
  const results = { facebook: null, instagram: null, threads: null, tiktok: null, errors: [] };

  if (ch.facebook?.enabled !== false && fbPageId && fbToken) {
    try {
      let res;
      if (tgFile) {
        const bin = await fetch(tgFile.fileUrl);
        const form = new FormData();
        form.append("source", new Blob([await bin.arrayBuffer()], { type: bin.headers.get("content-type") || "image/jpeg" }), tgFile.fileName);
        form.append("caption", fullFb);
        form.append("access_token", fbToken);
        res = await fetch(`${FB_GRAPH}/${fbPageId}/photos`, { method: "POST", body: form });
      } else if (pubImgUrl) {
        res = await fetch(`${FB_GRAPH}/${fbPageId}/photos`, { method: "POST", body: new URLSearchParams({ url: pubImgUrl, caption: fullFb, access_token: fbToken }) });
      } else throw new Error("Bài chưa có ảnh");
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j.error) throw new Error(j.error?.message || res.statusText);
      const pid = j.post_id || j.id;
      results.facebook = { fbPostId: pid, fbPermalink: `https://www.facebook.com/${pid}` };
    } catch (e) { results.errors.push(`Facebook: ${e.message}`); }
  }
  if (ch.instagram?.enabled && ch.instagram?.userId && fbToken && pubImgUrl) {
    try {
      const c1 = await (await fetch(`${FB_GRAPH}/${ch.instagram.userId}/media`, { method: "POST", body: new URLSearchParams({ image_url: pubImgUrl, caption: post.final?.igCaption || fullFb, access_token: fbToken }) })).json();
      if (!c1.id) throw new Error(c1.error?.message || "IG create err");
      const c2 = await (await fetch(`${FB_GRAPH}/${ch.instagram.userId}/media_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c1.id, access_token: fbToken }) })).json();
      if (!c2.id) throw new Error(c2.error?.message || "IG publish err");
      results.instagram = { igPostId: c2.id };
    } catch (e) { results.errors.push(`Instagram: ${e.message}`); }
  }
  if (ch.threads?.enabled && ch.threads?.userId && ch.threads?.accessToken) {
    try {
      const p = { media_type: pubImgUrl ? "IMAGE" : "TEXT", text: String(post.final?.threadsCaption || fullFb).slice(0, 490), access_token: ch.threads.accessToken };
      if (pubImgUrl) p.image_url = pubImgUrl;
      const c1 = await (await fetch(`${THREADS_GRAPH}/${ch.threads.userId}/threads`, { method: "POST", body: new URLSearchParams(p) })).json();
      if (!c1.id) throw new Error(c1.error?.message || "Threads create err");
      const c2 = await (await fetch(`${THREADS_GRAPH}/${ch.threads.userId}/threads_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c1.id, access_token: ch.threads.accessToken }) })).json();
      if (!c2.id) throw new Error(c2.error?.message || "Threads publish err");
      results.threads = { threadsPostId: c2.id };
    } catch (e) { results.errors.push(`Threads: ${e.message}`); }
  }
  if (ch.tiktok?.enabled && ch.tiktok?.accessToken && pubImgUrl) {
    try {
      const r = await fetch("https://open.tiktokapis.com/v2/post/publish/content/init/", {
        method: "POST",
        headers: { Authorization: `Bearer ${ch.tiktok.accessToken}`, "Content-Type": "application/json; charset=UTF-8" },
        body: JSON.stringify({
          post_info: { title: String(post.final?.title || "Chạm Coffee & Tea").slice(0, 90), description: String(post.final?.tiktokCaption || fullFb).slice(0, 2200) },
          source_info: { source: "PULL_FROM_URL", photo_cover_index: 0, photo_images: [pubImgUrl] },
          post_mode: "MEDIA_UPLOAD",
          media_type: "PHOTO",
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || (j.error?.code && j.error.code !== "ok")) throw new Error(j.error?.message || r.statusText);
      results.tiktok = { tiktokPublishId: j.data?.publish_id || "sent_to_inbox" };
    } catch (e) { results.errors.push(`TikTok: ${e.message}`); }
  }
  if (!results.facebook && !results.instagram && !results.threads && !results.tiktok) {
    throw new Error(results.errors.join(" | ") || "Chưa cấu hình kênh đăng nào (nhập Token trên tab Hội Đồng AI & Luật tại bot.cham.info.vn).");
  }
  return results;
}

// ===== TELEGRAM HELPERS =====
function authorizedChatIds(env) {
  const a = String(env.TELEGRAM_ALLOWED_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const h = String(env.TELEGRAM_HIDDEN_ADMIN_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  return [...new Set([...a, ...h])];
}
async function tgCall(env, method, payload) {
  if (!env.TELEGRAM_BOT_TOKEN) return null;
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const j = await r.json().catch(() => null);
  // Fallback to plain text if Telegram rejects HTML entities
  if (j && !j.ok && payload?.parse_mode === "HTML" && method === "sendMessage") {
    const plain = { ...payload, text: String(payload.text || "").replace(/<[^>]+>/g, "") };
    delete plain.parse_mode;
    const r2 = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plain),
    });
    return r2.json().catch(() => null);
  }
  return j;
}
async function sendAdmins(env, text, extra = {}) {
  for (const id of authorizedChatIds(env)) await tgCall(env, "sendMessage", { chat_id: id, text, parse_mode: "HTML", ...extra });
}
async function sendDraftTg(env, chatId, post) {
  const full = buildFullCaption(post.final);
  const warn = post.final?.guardrails?.length ? `\n⚠️ <b>Kiểm duyệt:</b> ${escHtml(post.final.guardrails.join("; "))}` : "";
  const msg = `📝 <b>BẢN NHÁP · ${escHtml(post.date)} (${escHtml(post.publishTime)})</b>\n📌 <b>Chủ đề:</b> ${escHtml(post.topic)}\n🧠 <b>Đầu Não:</b> ${escHtml(post.final?.editorProvider || "AI")}${warn}\n────────────────────\n${escHtml(full)}\n────────────────────\n🎨 <b>Prompt ảnh (4:5):</b>\n<code>${escHtml(post.final?.imagePrompt || "")}</code>`;
  const r = await tgCall(env, "sendMessage", {
    chat_id: chatId, text: msg.slice(0, 4050), parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "✅ Duyệt", callback_data: `approve:${post.id}` }, { text: "🔄 Viết lại", callback_data: `rewrite:${post.id}` }], [{ text: "✏️ Sửa theo ý", callback_data: `edit:${post.id}` }, { text: "❌ Bỏ bài", callback_data: `skip:${post.id}` }]] },
  });
  return r?.result?.message_id || null;
}
async function researchTopicsWithAI(env, state, { count = 7, focus = "" } = {}) {
  const menu = await loadLiveMenu(env);
  const menuTxt = menu.map((m) => `- ${m.name} (${m.group}): S ${Math.round(m.sellPrice / 1000)}K · M ${Math.round(m.sellPriceM / 1000)}K · L ${Math.round(m.sellPriceL / 1000)}K`).join("\n");
  const today = vnTodayISO(env, 0);
  const existing = (state.settings.topicBacklog || []).map((t) => t.topic);
  const recent = (state.posts || []).slice(0, 30).map((p) => p.topic);
  const avoidList = [...new Set([...existing, ...recent])].slice(0, 45).map((s) => `- ${s}`).join("\n") || "(Chưa có)";

  const sys = `Bạn là Giám Đốc Nội Dung & Nghiên Cứu Xu Hướng F&B 2026 cho ${CHAM_BRAND.name} (${CHAM_BRAND.address}, gần ĐH Sư Phạm, KHTN, ĐH Sài Gòn, dân văn phòng TP.HCM/Quận 1; định vị ${CHAM_BRAND.positioning}).
Nhiệm vụ: Tự research xu hướng mạng xã hội hiện tại (POV, storytelling đời thật, gu sống chậm, nhịp sống Sài Gòn – TP.HCM ngày ${today}) để đề xuất đúng ${count} CHỦ ĐỀ BÀI VIẾT MỚI hoàn toàn, hợp thời, sắc nét, dễ kéo tương tác và chuyển đổi ra đơn.
QUY TẮC:
- Chỉ dùng nguồn cà phê Đắk Lắk (Tây Nguyên) và các món nằm trong menu 16 món hiện tại.
- Khi nhắc Matcha phải bám key: "${CHAM_BRAND.matchaKey}".
- Rải đều 4 trụ cột: "Bán hàng & Món nổi bật", "Kiến thức Đắk Lắk & 100% Matcha Shizuoka", "Tương tác & Đời sống Sài Gòn – TP.HCM", "Ưu đãi & Dịp lễ / Thời tiết".
- KHÔNG lặp lại bất kỳ ý tưởng nào trong danh sách đã có.
Trả về ĐÚNG JSON thuần (không markdown thừa):
{"topics":[{"topic":"Tiêu đề chủ đề cụ thể, hợp xu hướng 2026","pillar":"Tên 1 trong 4 trụ cột","hook":"Góc mở bài POV/insight 1 câu đánh trúng tim đen","targetDrink":"Tên món chính từ menu"}]}`;

  const usr = `NGÀY HIỆN TẠI: ${today}
${focus ? `TRỌNG TÂM NGƯỜI DÙNG YÊU CẦU: ${focus}\n` : ""}MENU LIVE 16 MÓN CỦA CHẠM:
${menuTxt}

DANH SÁCH CHỦ ĐỀ ĐÃ CÓ / ĐÃ ĐĂNG (CẤM TRÙNG):
${avoidList}

Hãy research và tạo đúng ${count} chủ đề mới nhất cho tuần tới.`;

  const out = await callWithFallback(env, state, ["gemini", "groq", "nvidia", "openrouter", "cloudflare"], sys, usr, true);
  let parsed = [];
  try {
    const j = JSON.parse(stripJson(out.text));
    parsed = Array.isArray(j.topics) ? j.topics : [];
  } catch (_) {
    parsed = [];
  }
  const existingSet = new Set(existing.map((s) => s.toLowerCase().trim()));
  const added = [];
  for (const item of parsed) {
    const topic = String(item?.topic || "").trim();
    if (!topic || existingSet.has(topic.toLowerCase())) continue;
    if (checkGuardrails(topic).some((g) => g.startsWith("Từ cấm"))) continue;
    const entry = {
      topic,
      pillar: String(item?.pillar || "Bán hàng & Món nổi bật").trim(),
      hook: String(item?.hook || "").trim(),
      targetDrink: String(item?.targetDrink || "").trim(),
      used: false,
      aiResearched: true,
      researchedAt: today,
    };
    state.settings.topicBacklog.push(entry);
    existingSet.add(topic.toLowerCase());
    added.push(entry);
  }
  return { added, provider: out.label };
}

async function pickTopic(env, state, custom = "") {
  if (custom) return { topic: custom, pillar: "Tin nóng / Chủ đề riêng" };
  const unusedCount = (state.settings.topicBacklog || []).filter((t) => !t.used).length;
  if (unusedCount < 3) {
    try {
      await researchTopicsWithAI(env, state, { count: 7 });
    } catch (_) {}
  }
  const u = (state.settings.topicBacklog || []).find((t) => !t.used);
  if (u) { u.used = true; return { topic: u.topic, pillar: u.pillar }; }
  return { topic: "100% Matcha Shizuoka nguyên chất không pha trộn & Cà phê Đắk Lắk từ 15K tại Chạm TP.HCM", pillar: "Bán hàng & Món nổi bật" };
}
async function createPost(env, state, { date, topic = "", pillar = "", publishTime = "" }) {
  const menu = await loadLiveMenu(env);
  const picked = topic ? { topic, pillar: pillar || "Chủ đề tùy chọn" } : await pickTopic(env, state);
  const { writers, final } = await runAICouncil(env, { state, menu, date, topic: picked.topic, pillar: picked.pillar });
  const now = new Date().toISOString();
  const post = {
    id: `post-${date}-${Date.now().toString(36)}`, date,
    publishTime: publishTime || state.settings.defaultPublishTime || "11:00",
    pillar: picked.pillar, topic: picked.topic, status: "draft",
    writers, final, imageFileId: "", imageUrl: "", fbPostId: "", fbPermalink: "",
    metrics: {}, telegramMsgId: null, createdAt: now, updatedAt: now,
  };
  state.posts.unshift(post);
  return post;
}

async function processTelegramUpdate(env, update) {
  const msg = update.message, cb = update.callback_query;
  const userId = String(msg?.from?.id || cb?.from?.id || "");
  const chatId = String(msg?.chat?.id || cb?.message?.chat?.id || "");
  const allowed = authorizedChatIds(env);
  if (allowed.length && !allowed.includes(userId)) return;

  try {
    await handleTelegramInner(env, update, msg, cb, chatId);
  } catch (err) {
    if (chatId) {
      await tgCall(env, "sendMessage", {
        chat_id: chatId,
        text: `❌ Bot gặp lỗi khi xử lý: ${String(err?.message || err).slice(0, 300)}\n👉 Bạn thử bấm lại hoặc mở https://bot.cham.info.vn để xem chi tiết.`,
      });
    }
  }
}

async function handleTelegramInner(env, update, msg, cb, chatId) {
  const state = await loadState(env);

  if (cb && cb.data === "bot:resume") {
    await tgCall(env, "answerCallbackQuery", { callback_query_id: cb.id });
    state.settings.botPaused = false;
    await saveState(env, state);
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: "▶️ <b>Đã bật lại Chạm Bot!</b> Hệ thống soạn bài, đăng tự động và báo cáo đã hoạt động trở lại." });
    return;
  }
  if (cb && cb.data === "bot:pause") {
    await tgCall(env, "answerCallbackQuery", { callback_query_id: cb.id });
    state.settings.botPaused = true;
    await saveState(env, state);
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: "⏸️ <b>Đã tạm tắt Chạm Bot.</b> Mọi lịch tự soạn bài, tự đăng và báo cáo đã dừng cho tới khi bạn bật lại." });
    return;
  }
  if (state.settings?.botPaused) {
    if (cb) await tgCall(env, "answerCallbackQuery", { callback_query_id: cb.id });
    await tgCall(env, "sendMessage", {
      chat_id: chatId,
      parse_mode: "HTML",
      text: "⏸️ <b>Tính năng Bot đăng bài đang TẠM TẮT</b> (mọi lịch tự tạo bài, tự đăng và báo cáo tự động đều đang dừng).\nBấm nút bên dưới khi bạn muốn bật lại:",
      reply_markup: { inline_keyboard: [[{ text: "▶️ Bật lại Bot ngay", callback_data: "bot:resume" }]] },
    });
    return;
  }

  if (cb) {
    const [act, pid] = String(cb.data || "").split(":");
    await tgCall(env, "answerCallbackQuery", { callback_query_id: cb.id });
    if (act === "quick") {
      if (pid === "tao_bai") {
        const d = vnTodayISO(env, 0);
        await tgCall(env, "sendMessage", { chat_id: chatId, text: `🧠 Hội đồng 3 AI đang viết bài xu hướng mới cho ngày ${d}...` });
        const post = await createPost(env, state, { date: d });
        post.telegramMsgId = await sendDraftTg(env, chatId, post);
        await saveState(env, state);
      } else if (pid === "research") {
        await tgCall(env, "sendMessage", { chat_id: chatId, text: "🔍 AI đang tự research xu hướng TP.HCM & sinh 7 chủ đề mới..." });
        const { added, provider } = await researchTopicsWithAI(env, state, { count: 7 });
        await saveState(env, state);
        const lines = added.map((t, i) => `${i + 1}. <b>${escHtml(t.topic)}</b>\n   <i>${escHtml(t.pillar)}</i>`).join("\n");
        await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: added.length ? `✅ <b>AI đã thêm ${added.length} chủ đề mới</b> (${escHtml(provider)}):\n\n${lines}` : "⚠️ Chưa tạo được chủ đề mới." });
      } else if (pid === "lich") {
        const list = state.posts.filter((p) => p.date >= vnTodayISO(env, 0) && p.status !== "skipped").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10);
        const ic = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng", published: "✅ Đã đăng", missed: "🔴 Lỡ giờ" };
        const body = list.length ? list.map((p) => `• <b>${p.date} (${p.publishTime})</b> — ${ic[p.status] || p.status}\n  <i>${escHtml(p.topic)}</i>`).join("\n") : "Chưa có bài. Gõ /len_tuan để tạo!";
        await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `📅 <b>HÀNG CHỜ CHẠM</b>\n\n${body}` });
      } else if (pid === "idea" && state.pendingIdea?.[chatId]) {
        const idea = state.pendingIdea[chatId];
        delete state.pendingIdea[chatId];
        await tgCall(env, "sendMessage", { chat_id: chatId, text: "⚡ Hội đồng 3 AI đang viết bài theo ý tưởng của bạn (~10 giây)..." });
        const post = await createPost(env, state, { date: vnTodayISO(env, 0), topic: idea, pillar: "Tin nóng" });
        post.telegramMsgId = await sendDraftTg(env, chatId, post);
        await saveState(env, state);
      }
      return;
    }
    const post = state.posts.find((p) => p.id === pid);
    if (!post) { await tgCall(env, "sendMessage", { chat_id: chatId, text: "Không tìm thấy bài viết." }); return; }
    if (act === "approve") {
      post.status = "waiting_image"; post.updatedAt = new Date().toISOString();
      const s = await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `✅ <b>Đã duyệt nội dung ngày ${escHtml(post.date)}!</b>\n👉 Hãy tạo ảnh theo prompt rồi <b>Reply trực tiếp tin nhắn này kèm ảnh</b>.\n<i>(Mã bài: ${escHtml(post.id)})</i>` });
      post.telegramMsgId = s?.result?.message_id || post.telegramMsgId;
      await saveState(env, state);
    } else if (act === "rewrite") {
      await tgCall(env, "sendMessage", { chat_id: chatId, text: `🔄 Hội đồng 3 AI đang viết lại góc mới cho ngày ${post.date}...` });
      const menu = await loadLiveMenu(env);
      const { writers, final } = await runAICouncil(env, { state, menu, date: post.date, topic: `${post.topic} (Góc tiếp cận mới khác bản cũ)`, pillar: post.pillar });
      post.writers = writers; post.final = final; post.status = "draft"; post.updatedAt = new Date().toISOString();
      post.telegramMsgId = await sendDraftTg(env, chatId, post);
      await saveState(env, state);
    } else if (act === "edit") {
      state.pendingEdit[chatId] = post.id;
      await saveState(env, state);
      await tgCall(env, "sendMessage", { chat_id: chatId, text: `✏️ Nhập yêu cầu sửa cho bài ngày ${post.date}:` });
    } else if (act === "skip") {
      post.status = "skipped"; post.updatedAt = new Date().toISOString();
      await saveState(env, state);
      await tgCall(env, "sendMessage", { chat_id: chatId, text: `❌ Đã hủy bài ngày ${post.date}.` });
    } else if (act === "confirm_publish") {
      if (!post.imageFileId && !post.imageUrl) { await tgCall(env, "sendMessage", { chat_id: chatId, text: "⚠️ Bài chưa có ảnh." }); return; }
      post.status = "scheduled"; post.updatedAt = new Date().toISOString();
      await saveState(env, state);
      await tgCall(env, "sendMessage", {
        chat_id: chatId, parse_mode: "HTML",
        text: `🟢 <b>Đã xếp lịch tự động đăng!</b>\n📅 ${escHtml(post.date)} lúc <b>${escHtml(post.publishTime)}</b>`,
        reply_markup: { inline_keyboard: [[{ text: "🚀 Đăng ngay", callback_data: `publish_now:${post.id}` }]] },
      });
    } else if (act === "publish_now") {
      try {
        const out = await publishMulti(env, post, state.settings);
        post.status = "published"; post.publishResults = out;
        if (out.facebook) { post.fbPostId = out.facebook.fbPostId; post.fbPermalink = out.facebook.fbPermalink; }
        post.updatedAt = new Date().toISOString();
        await saveState(env, state);
        const okTxt = [out.facebook && `✅ Facebook: ${out.facebook.fbPermalink}`, out.instagram && `✅ Instagram`, out.threads && `✅ Threads`, out.tiktok && `✅ TikTok Ảnh (nháp)`].filter(Boolean).join("\n");
        await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `🎉 <b>Đã đăng bài thành công!</b>\n${escHtml(okTxt)}` });
      } catch (e) { await tgCall(env, "sendMessage", { chat_id: chatId, text: `❌ Lỗi đăng bài: ${e.message}` }); }
    }
    return;
  }

  if (msg?.photo?.length) {
    const best = msg.photo[msg.photo.length - 1];
    const m = (msg.reply_to_message?.text || "").match(/Mã bài:\s*(post-[^\s)]+)/);
    let post = m ? state.posts.find((p) => p.id === m[1]) : state.posts.find((p) => p.status === "waiting_image");
    if (!post) { await tgCall(env, "sendMessage", { chat_id: chatId, text: "ℹ️ Chưa có bài nào đang chờ ảnh. Hãy bấm ✅ Duyệt trước." }); return; }
    post.imageFileId = best.file_id; post.updatedAt = new Date().toISOString();
    await saveState(env, state);
    await tgCall(env, "sendPhoto", {
      chat_id: chatId, photo: best.file_id,
      caption: `👀 XEM TRƯỚC ${post.date} (${post.publishTime})\n\n${buildFullCaption(post.final).slice(0, 960)}`,
      reply_markup: { inline_keyboard: [[{ text: "🟢 Xác nhận hẹn giờ", callback_data: `confirm_publish:${post.id}` }, { text: "🚀 Đăng ngay", callback_data: `publish_now:${post.id}` }], [{ text: "❌ Hủy", callback_data: `skip:${post.id}` }]] },
    });
    return;
  }

  const text = String(msg?.text || "").trim();
  if (!text) return;

  if (state.pendingEdit[chatId] && !text.startsWith("/")) {
    const pid = state.pendingEdit[chatId]; delete state.pendingEdit[chatId];
    const post = state.posts.find((p) => p.id === pid);
    if (post) {
      await tgCall(env, "sendMessage", { chat_id: chatId, text: "✏️ AI Đầu Não đang sửa lại bài..." });
      const menu = await loadLiveMenu(env);
      const { final } = await runAICouncil(env, { state, menu, date: post.date, topic: post.topic, pillar: post.pillar, editInstruction: text, previousCaption: buildFullCaption(post.final) });
      post.final = final; post.status = "draft"; post.updatedAt = new Date().toISOString();
      post.telegramMsgId = await sendDraftTg(env, chatId, post);
      await saveState(env, state);
    }
    return;
  }

  if (text === "/start" || text === "/help") {
    await tgCall(env, "sendMessage", {
      chat_id: chatId, parse_mode: "HTML",
      text: `👋 <b>Chạm Coffee &amp; Tea — Bot AI Đa Kênh</b>\n\n• <code>/len_tuan</code> — Tạo sẵn nháp 7 ngày tới (tự research nếu kho sắp hết)\n• <code>/research_chu_de [gợi ý]</code> — AI tự research &amp; thêm 7 chủ đề mới vào kho\n• <code>/tao_bai 2026-12-18</code> — Tạo bài 1 ngày\n• <code>/bai_nong &lt;ý tưởng&gt;</code> — Viết bài đột xuất\n• <code>/lich</code> — Xem hàng chờ tuần\n\n🌐 Dashboard: ${escHtml(env.APP_BASE_URL || "https://bot.cham.info.vn")}`,
    });
  } else if (text.startsWith("/research_chu_de")) {
    const focus = text.replace("/research_chu_de", "").trim();
    await tgCall(env, "sendMessage", { chat_id: chatId, text: `🔍 AI đang tự research bối cảnh TP.HCM & menu live để sinh 7 chủ đề mới${focus ? ` (${focus})` : ""}...` });
    const { added, provider } = await researchTopicsWithAI(env, state, { count: 7, focus });
    await saveState(env, state);
    const lines = added.map((t, i) => `${i + 1}. <b>${escHtml(t.topic)}</b>\n   <i>${escHtml(t.pillar)}${t.targetDrink ? ` · ${escHtml(t.targetDrink)}` : ""}</i>`).join("\n");
    await tgCall(env, "sendMessage", {
      chat_id: chatId, parse_mode: "HTML",
      text: added.length ? `✅ <b>AI đã research &amp; thêm ${added.length} chủ đề mới</b> (${escHtml(provider)}):\n\n${lines}` : "⚠️ Không tạo được chủ đề mới lúc này, thử lại sau ít phút.",
    });
  } else if (text.startsWith("/len_tuan")) {
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "🗓️ Hội đồng 3 AI đang lên lịch 7 ngày tới (bỏ qua ngày đã có bài sẵn)..." });
    let c = 0;
    for (let i = 0; i < 7; i++) {
      const d = vnTodayISO(env, i);
      if (state.posts.some((p) => p.date === d && ["scheduled", "published", "draft", "waiting_image"].includes(p.status))) continue;
      const post = await createPost(env, state, { date: d });
      post.telegramMsgId = await sendDraftTg(env, chatId, post);
      c++;
    }
    await saveState(env, state);
    await tgCall(env, "sendMessage", { chat_id: chatId, text: c ? `✅ Đã tạo xong ${c} bản nháp cho tuần này!` : "ℹ️ Cả 7 ngày tới đã có bài sẵn." });
  } else if (text.startsWith("/tao_bai")) {
    const arg = text.replace("/tao_bai", "").trim();
    const d = /^\d{4}-\d{2}-\d{2}$/.test(arg) ? arg : vnTodayISO(env, 0);
    await tgCall(env, "sendMessage", { chat_id: chatId, text: `🧠 Hội đồng 3 AI đang viết bài cho ngày ${d}...` });
    const post = await createPost(env, state, { date: d });
    post.telegramMsgId = await sendDraftTg(env, chatId, post);
    await saveState(env, state);
  } else if (text.startsWith("/bai_nong")) {
    const idea = text.replace("/bai_nong", "").trim();
    if (!idea) { await tgCall(env, "sendMessage", { chat_id: chatId, text: "👉 Nhập kèm ý tưởng, VD: /bai_nong Trời mưa TP.HCM uống Matcha nóng" }); return; }
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "⚡ Đang viết bài nóng trong ~15 giây..." });
    const post = await createPost(env, state, { date: vnTodayISO(env, 0), topic: idea, pillar: "Tin nóng" });
    post.telegramMsgId = await sendDraftTg(env, chatId, post);
    await saveState(env, state);
  } else if (text === "/chot_ngay") {
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "🌙 Đang tổng hợp doanh thu, chi phí & hiệu quả bài đăng hôm nay..." });
    await syncPostMetrics(env, state);
    await saveState(env, state);
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: await buildNightlyReportMessage(env, state) });
  } else if (text === "/bao_cao" || text === "/report") {
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "📊 Đang đồng bộ chỉ số bài đăng mới nhất..." });
    await syncPostMetrics(env, state);
    await saveState(env, state);
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: buildMorningReportMessage(env, state) });
  } else if (text === "/lich") {
    const list = state.posts.filter((p) => p.date >= vnTodayISO(env, 0) && p.status !== "skipped").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10);
    const ic = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng", published: "✅ Đã đăng", missed: "🔴 Lỡ giờ" };
    const body = list.length ? list.map((p) => `• <b>${p.date} (${p.publishTime})</b> — ${ic[p.status] || p.status}\n  <i>${escHtml(p.topic)}</i>`).join("\n") : "Chưa có bài. Gõ /len_tuan để tạo!";
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `📅 <b>HÀNG CHỜ CHẠM</b>\n\n${body}` });
  } else {
    // Always respond to normal messages instead of staying silent!
    const buttons = [
      [{ text: "⚡ Viết bài hôm nay", callback_data: "quick:tao_bai" }, { text: "🔍 AI Research 7 chủ đề", callback_data: "quick:research" }],
      [{ text: "📅 Xem hàng chờ tuần", callback_data: "quick:lich" }],
    ];
    let intro = "👋 Chạm Bot đang trực tuyến và sẵn sàng!";
    if (text.length >= 10 && !text.startsWith("/")) {
      if (!state.pendingIdea) state.pendingIdea = {};
      state.pendingIdea[chatId] = text;
      await saveState(env, state);
      buttons.unshift([{ text: "✨ Dùng tin nhắn này viết bài ngay", callback_data: "quick:idea" }]);
      intro = `💡 Đã nhận ý tưởng: <i>"${escHtml(text.slice(0, 120))}"</i>\nBấm nút bên dưới để Hội đồng 3 AI viết bài ngay, hoặc chọn nhanh:`;
    } else {
      intro = `👋 <b>Chạm Bot đang online!</b> Chọn nhanh bên dưới hoặc gõ lệnh:\n• <code>/tao_bai</code> · <code>/len_tuan</code> · <code>/research_chu_de</code> · <code>/bai_nong &lt;ý tưởng&gt;</code> · <code>/lich</code>`;
    }
    await tgCall(env, "sendMessage", {
      chat_id: chatId,
      parse_mode: "HTML",
      text: intro,
      reply_markup: { inline_keyboard: buttons },
    });
  }
}

// ===== ANALYTICS SYNC (FB / IG / THREADS) & 09:00 MORNING REPORT =====
async function syncPostMetrics(env, state) {
  const ch = state.settings?.channels || {};
  const fbToken = ch.facebook?.pageAccessToken || env.FB_PAGE_ACCESS_TOKEN || "";
  const thToken = ch.threads?.accessToken || "";
  const published = (state.posts || []).filter((p) => p.status === "published").slice(0, 25);
  let synced = 0;
  const errors = [];

  for (const post of published) {
    const m = { ...(post.metrics || {}) };
    let updated = false;

    if (post.fbPostId && fbToken) {
      try {
        const r1 = await fetch(
          `${FB_GRAPH}/${encodeURIComponent(post.fbPostId)}?fields=likes.summary(true),comments.summary(true),shares,permalink_url&access_token=${encodeURIComponent(fbToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const j1 = await r1.json().catch(() => ({}));
        if (r1.ok && !j1.error) {
          m.likes = Number(j1.likes?.summary?.total_count || 0);
          m.comments = Number(j1.comments?.summary?.total_count || 0);
          m.shares = Number(j1.shares?.count || 0);
          if (j1.permalink_url) post.fbPermalink = j1.permalink_url;
          updated = true;
        } else if (j1.error?.message) {
          errors.push(`FB(${post.date}): ${j1.error.message}`);
        }

        const r2 = await fetch(
          `${FB_GRAPH}/${encodeURIComponent(post.fbPostId)}/insights?metric=post_impressions_unique,post_impressions&access_token=${encodeURIComponent(fbToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const j2 = await r2.json().catch(() => ({}));
        if (r2.ok && Array.isArray(j2.data)) {
          for (const item of j2.data) {
            const val = Number(item.values?.[0]?.value || 0);
            if (item.name === "post_impressions_unique") m.reach = val;
            if (item.name === "post_impressions") m.impressions = val;
          }
          updated = true;
        }
      } catch (e) { errors.push(`FB(${post.date}): ${e.message}`); }
    }

    const igId = post.publishResults?.instagram?.igPostId;
    if (igId && fbToken) {
      try {
        const rIg = await fetch(
          `${FB_GRAPH}/${encodeURIComponent(igId)}?fields=like_count,comments_count&access_token=${encodeURIComponent(fbToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const jIg = await rIg.json().catch(() => ({}));
        if (rIg.ok && !jIg.error) {
          m.igLikes = Number(jIg.like_count || 0);
          m.igComments = Number(jIg.comments_count || 0);
          updated = true;
        }
      } catch (_) {}
    }

    const thId = post.publishResults?.threads?.threadsPostId;
    if (thId && thToken) {
      try {
        const rTh = await fetch(
          `${THREADS_GRAPH}/${encodeURIComponent(thId)}/insights?metric=views,likes,replies,reposts&access_token=${encodeURIComponent(thToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const jTh = await rTh.json().catch(() => ({}));
        if (rTh.ok && Array.isArray(jTh.data)) {
          for (const item of jTh.data) {
            const val = Number(item.values?.[0]?.value || 0);
            if (item.name === "views") m.threadsViews = val;
            if (item.name === "likes") m.threadsLikes = val;
            if (item.name === "replies") m.threadsReplies = val;
          }
          updated = true;
        }
      } catch (_) {}
    }

    if (updated) {
      m.totalLikes = (Number(m.likes) || 0) + (Number(m.igLikes) || 0) + (Number(m.threadsLikes) || 0);
      m.totalComments = (Number(m.comments) || 0) + (Number(m.igComments) || 0) + (Number(m.threadsReplies) || 0);
      m.totalShares = Number(m.shares) || 0;
      m.totalReach = (Number(m.reach) || 0) + (Number(m.threadsViews) || 0);
      m.engagement = m.totalLikes + m.totalComments + m.totalShares;
      m.er = m.totalReach > 0 ? Number(((m.engagement / m.totalReach) * 100).toFixed(2)) : 0;
      m.syncedAt = new Date().toISOString();
      post.metrics = m;
      synced++;
    }
  }
  return { synced, errors: errors.slice(0, 5), hasToken: Boolean(fbToken || thToken) };
}

function computeAnalytics(env, state) {
  const today = vnTodayISO(env, 0);
  const weekAgo = vnTodayISO(env, -7);
  const pubAll = (state.posts || []).filter((p) => p.status === "published");
  const pub7d = pubAll.filter((p) => p.date >= weekAgo && p.date <= today);

  const sum = (list) => {
    let reach = 0, likes = 0, comments = 0, shares = 0, engagement = 0;
    for (const p of list) {
      const m = p.metrics || {};
      const r = Number(m.totalReach ?? m.reach ?? 0);
      const l = Number(m.totalLikes ?? m.likes ?? 0);
      const c = Number(m.totalComments ?? m.comments ?? 0);
      const s = Number(m.totalShares ?? m.shares ?? 0);
      const e = Number(m.engagement ?? (l + c + s));
      reach += r; likes += l; comments += c; shares += s; engagement += e;
    }
    const er = reach > 0 ? Number(((engagement / reach) * 100).toFixed(2)) : 0;
    const avgEng = list.length ? Number((engagement / list.length).toFixed(1)) : 0;
    return { count: list.length, reach, likes, comments, shares, engagement, er, avgEng };
  };

  const pillarMap = {};
  for (const p of pubAll) {
    const key = p.pillar || "Khác";
    if (!pillarMap[key]) pillarMap[key] = { pillar: key, count: 0, reach: 0, engagement: 0 };
    const m = p.metrics || {};
    pillarMap[key].count += 1;
    pillarMap[key].reach += Number(m.totalReach ?? m.reach ?? 0);
    pillarMap[key].engagement += Number(m.engagement ?? ((Number(m.likes) || 0) + (Number(m.comments) || 0) + (Number(m.shares) || 0)));
  }
  const pillarStats = Object.values(pillarMap)
    .map((x) => ({ ...x, avgEng: x.count ? Number((x.engagement / x.count).toFixed(1)) : 0 }))
    .sort((a, b) => b.avgEng - a.avgEng || b.count - a.count);

  const rankedPosts = pubAll
    .map((p) => {
      const m = p.metrics || {};
      const reach = Number(m.totalReach ?? m.reach ?? 0);
      const likes = Number(m.totalLikes ?? m.likes ?? 0);
      const comments = Number(m.totalComments ?? m.comments ?? 0);
      const shares = Number(m.totalShares ?? m.shares ?? 0);
      const engagement = Number(m.engagement ?? (likes + comments + shares));
      const er = reach > 0 ? Number(((engagement / reach) * 100).toFixed(2)) : 0;
      const channels = [
        (p.fbPostId || p.publishResults?.facebook) && "FB",
        p.publishResults?.instagram && "IG",
        p.publishResults?.threads && "Threads",
        p.publishResults?.tiktok && "TikTok",
      ].filter(Boolean);
      return { id: p.id, date: p.date, publishTime: p.publishTime, topic: p.topic, pillar: p.pillar, fbPermalink: p.fbPermalink, channels, reach, likes, comments, shares, engagement, er, syncedAt: m.syncedAt || "" };
    })
    .sort((a, b) => b.engagement - a.engagement || b.reach - a.reach || b.date.localeCompare(a.date));

  return {
    last7Days: sum(pub7d),
    allTime: sum(pubAll),
    pillarStats,
    topPosts: rankedPosts.slice(0, 15),
    lastSyncedAt: rankedPosts.find((x) => x.syncedAt)?.syncedAt || "",
  };
}

function buildMorningReportMessage(env, state) {
  const today = vnTodayISO(env, 0);
  const an = computeAnalytics(env, state);
  const d7 = an.last7Days;
  const schedCount = (state.posts || []).filter((p) => p.status === "scheduled").length;
  const pendingCount = (state.posts || []).filter((p) => p.status === "draft" || p.status === "waiting_image").length;
  const unusedTopics = (state.settings?.topicBacklog || []).filter((t) => !t.used).length;
  const todayPost = (state.posts || []).find((p) => p.date === today && p.status !== "skipped");
  const stLabel = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng tự đăng", published: "✅ Đã đăng", missed: "🔴 Lỡ giờ" };

  const top = an.topPosts[0];
  const topLine = top
    ? `🏆 <b>Bài nổi bật nhất:</b> <i>${escHtml(top.topic.slice(0, 80))}</i> (${top.date})\n   👁 ${top.reach} tiếp cận · 👍 ${top.likes} · 💬 ${top.comments} · ↗️ ${top.shares}${top.fbPermalink ? `\n   🔗 ${top.fbPermalink}` : ""}`
    : `🏆 <b>Bài nổi bật:</b> Chưa có bài đã đăng để đo chỉ số.`;

  const bestPillar = an.pillarStats[0];
  const pillarLine = bestPillar
    ? `🎯 <b>Trụ cột hiệu quả nhất:</b> ${escHtml(bestPillar.pillar)} (TB ${bestPillar.avgEng} tương tác/bài)`
    : "";

  return [
    `📊 <b>BÁO CÁO HIỆU QUẢ 09:00 SÁNG · CHẠM (${today})</b>`,
    ``,
    `📈 <b>Hiệu quả 7 ngày qua:</b>`,
    `• Bài đã đăng: <b>${d7.count}</b> bài (Tổng cộng: ${an.allTime.count} bài)`,
    `• Lượt tiếp cận (Reach): <b>${d7.reach.toLocaleString("vi-VN")}</b>`,
    `• Tổng tương tác: <b>${d7.engagement.toLocaleString("vi-VN")}</b> (👍 ${d7.likes} · 💬 ${d7.comments} · ↗️ ${d7.shares})`,
    d7.reach > 0 ? `• Tỷ lệ tương tác (ER): <b>${d7.er}%</b>` : null,
    ``,
    topLine,
    pillarLine || null,
    ``,
    `📅 <b>Lịch hôm nay (${today}):</b>`,
    todayPost
      ? `• ${stLabel[todayPost.status] || todayPost.status} (${todayPost.publishTime}) — <i>${escHtml(todayPost.topic.slice(0, 90))}</i>`
      : `• Chưa có bài cho hôm nay (gõ <code>/tao_bai</code> để viết ngay)`,
    `• Hàng chờ tuần: <b>${schedCount}</b> sẵn sàng · <b>${pendingCount}</b> chờ duyệt/ảnh · Kho còn <b>${unusedTopics}</b> chủ đề`,
    ``,
    `🌐 Xem biểu đồ chi tiết: ${escHtml(env.APP_BASE_URL || "https://bot.cham.info.vn")}`,
  ].filter((x) => x !== null).join("\n");
}

function vnd(n) {
  return `${Math.round(Number(n) || 0).toLocaleString("vi-VN")} ₫`;
}

async function loadDailyFinance(env, dateStr) {
  const monthPrefix = `${dateStr.slice(0, 7)}%`;
  const fin = {
    ordersCount: 0, cupsCount: 0, revenue: 0, cost: 0, grossProfit: 0,
    byMethod: {}, expenseToday: 0, depositToday: 0, expenseCats: [],
    monthRevenue: 0, monthProfit: 0, monthExpense: 0, fundBalance: 0,
  };
  if (!env.DB) return fin;
  try {
    const oDay = await env.DB.prepare(
      "SELECT COUNT(*) AS cnt, COALESCE(SUM(cups_count),0) AS cups, COALESCE(SUM(total_revenue),0) AS rev, COALESCE(SUM(total_cost),0) AS cost, COALESCE(SUM(profit),0) AS prof FROM orders WHERE order_date = ?"
    ).bind(dateStr).first();
    if (oDay) {
      fin.ordersCount = Number(oDay.cnt || 0);
      fin.cupsCount = Number(oDay.cups || 0);
      fin.revenue = Number(oDay.rev || 0);
      fin.cost = Number(oDay.cost || 0);
      fin.grossProfit = Number(oDay.prof || 0);
    }
    const oMethods = await env.DB.prepare(
      "SELECT payment_method, COUNT(*) AS cnt, COALESCE(SUM(total_revenue),0) AS rev FROM orders WHERE order_date = ? GROUP BY payment_method"
    ).bind(dateStr).all();
    for (const r of oMethods?.results || []) {
      fin.byMethod[r.payment_method] = { count: Number(r.cnt || 0), revenue: Number(r.rev || 0) };
    }
    const oMonth = await env.DB.prepare(
      "SELECT COALESCE(SUM(total_revenue),0) AS rev, COALESCE(SUM(profit),0) AS prof FROM orders WHERE order_date LIKE ?"
    ).bind(monthPrefix).first();
    if (oMonth) {
      fin.monthRevenue = Number(oMonth.rev || 0);
      fin.monthProfit = Number(oMonth.prof || 0);
    }
  } catch (_) {}

  try {
    const tDay = await env.DB.prepare(
      "SELECT type, category, COALESCE(SUM(amount),0) AS total FROM transactions WHERE date = ? GROUP BY type, category"
    ).bind(dateStr).all();
    for (const r of tDay?.results || []) {
      const amt = Number(r.total || 0);
      if (r.type === "expense") {
        fin.expenseToday += amt;
        fin.expenseCats.push({ category: r.category || "Khác", amount: amt });
      } else if (r.type === "deposit") {
        fin.depositToday += amt;
      }
    }
    const tMonth = await env.DB.prepare(
      "SELECT COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) AS exp FROM transactions WHERE date LIKE ?"
    ).bind(monthPrefix).first();
    if (tMonth) fin.monthExpense = Number(tMonth.exp || 0);

    const tBal = await env.DB.prepare(
      "SELECT COALESCE(SUM(CASE WHEN type='deposit' THEN amount ELSE -amount END),0) AS bal FROM transactions"
    ).first();
    if (tBal) fin.fundBalance = Number(tBal.bal || 0);
  } catch (_) {}

  return fin;
}

async function buildNightlyReportMessage(env, state) {
  const today = vnTodayISO(env, 0);
  const tomorrow = vnTodayISO(env, 1);
  const fin = await loadDailyFinance(env, today);
  const an = computeAnalytics(env, state);
  const d7 = an.last7Days;

  const methodNames = { cash: "Tiền mặt", vietqr: "VietQR", grab: "GrabFood", be: "BeFood", shopee: "ShopeeFood" };
  const methodParts = Object.entries(fin.byMethod).map(([k, v]) => `${methodNames[k] || k}: ${vnd(v.revenue)} (${v.count}đ)`);
  const catParts = fin.expenseCats.sort((a, b) => b.amount - a.amount).map((c) => `${c.category}: ${vnd(c.amount)}`);
  const netToday = fin.grossProfit - fin.expenseToday;

  const todayPost = (state.posts || []).find((p) => p.date === today && p.status === "published");
  const tomorrowPost = (state.posts || []).find((p) => p.date === tomorrow && p.status !== "skipped");
  const stLabel = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng tự đăng", published: "✅ Đã đăng" };
  const top = an.topPosts[0];

  return [
    `🌙 <b>BÁO CÁO CHỐT NGÀY 23:00 · CHẠM (${today})</b>`,
    ``,
    `💰 <b>1. DOANH THU &amp; CHI PHÍ HÔM NAY</b>`,
    `• Đơn POS: <b>${fin.ordersCount} đơn</b> · <b>${fin.cupsCount} ly</b>`,
    `• Doanh thu: <b>${vnd(fin.revenue)}</b>${methodParts.length ? `\n   ↳ ${escHtml(methodParts.join(" · "))}` : ""}`,
    `• Giá vốn nguyên liệu: <b>${vnd(fin.cost)}</b> → Lãi gộp: <b>${vnd(fin.grossProfit)}</b>`,
    `• Chi phí Sổ Quỹ hôm nay: <b>${vnd(fin.expenseToday)}</b>${catParts.length ? `\n   ↳ ${escHtml(catParts.join(" · "))}` : ""}`,
    fin.depositToday > 0 ? `• Nạp quỹ hôm nay: <b>+${vnd(fin.depositToday)}</b>` : null,
    `• Chênh lệch ngày (Lãi gộp − Chi hôm nay): <b>${netToday >= 0 ? "+" : ""}${vnd(netToday)}</b>`,
    `• Số dư Quỹ chung hiện tại: <b>${vnd(fin.fundBalance)}</b>`,
    `• Lũy kế tháng ${today.slice(5, 7)}/${today.slice(0, 4)}: Doanh thu <b>${vnd(fin.monthRevenue)}</b> · Lãi gộp <b>${vnd(fin.monthProfit)}</b> · Chi phí <b>${vnd(fin.monthExpense)}</b>`,
    ``,
    `📊 <b>2. HIỆU QUẢ ĐĂNG BÀI</b>`,
    todayPost
      ? `• Bài hôm nay: <i>${escHtml(todayPost.topic.slice(0, 80))}</i>\n   👁 ${(todayPost.metrics?.totalReach ?? todayPost.metrics?.reach ?? 0).toLocaleString("vi-VN")} reach · 👍 ${todayPost.metrics?.totalLikes ?? todayPost.metrics?.likes ?? 0} · 💬 ${todayPost.metrics?.totalComments ?? todayPost.metrics?.comments ?? 0} · ↗️ ${todayPost.metrics?.totalShares ?? todayPost.metrics?.shares ?? 0}`
      : `• Hôm nay chưa có bài đã đăng lên Fanpage.`,
    `• 7 ngày qua: <b>${d7.count} bài</b> · <b>${d7.reach.toLocaleString("vi-VN")}</b> reach · <b>${d7.engagement.toLocaleString("vi-VN")}</b> tương tác${d7.reach > 0 ? ` (ER ${d7.er}%)` : ""}`,
    top ? `• 🏆 Nổi bật nhất: <i>${escHtml(top.topic.slice(0, 75))}</i> (${top.engagement} tương tác)` : null,
    `• 📅 Ngày mai (${tomorrow}): ${tomorrowPost ? `${stLabel[tomorrowPost.status] || tomorrowPost.status} (${tomorrowPost.publishTime})` : "Chưa có bài — 07:30 sáng mai AI sẽ tự soạn"}`,
    ``,
    `🌐 Manage: https://manage.cham.info.vn · Bot: ${escHtml(env.APP_BASE_URL || "https://bot.cham.info.vn")}`,
  ].filter((x) => x !== null).join("\n");
}

// ===== WORKER FETCH & CRON HANDLERS =====
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname, m = request.method;
    try {
      if (m === "GET" && (p === "/" || p === "/index.html")) {
        return new Response(DASHBOARD_HTML, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
      }
      if (m === "GET" && p === "/api/health") {
        const state = await loadState(env);
        return jsonResp({ ok: true, service: "cham-fanpage-bot", runtime: "cloudflare-workers", todayVN: vnTodayISO(env, 0), nowVN: vnNowHM(env), providers: getProviderAvailability(env, state.settings), d1Connected: Boolean(env.DB), telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN) });
      }
      if (m === "POST" && p === "/webhook/telegram") {
        if (env.TELEGRAM_WEBHOOK_SECRET && request.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET) return jsonResp({ error: "Forbidden" }, 403);
        const upd = await request.json().catch(() => ({}));
        ctx.waitUntil(processTelegramUpdate(env, upd));
        return jsonResp({ ok: true });
      }
      if (m === "POST" && p === "/api/auth/login") {
        const body = await request.json().catch(() => ({}));
        const u = String(body.username || "").trim().toLowerCase(), pw = String(body.password || "");
        if (!u || !pw) return jsonResp({ error: "Vui lòng nhập đầy đủ tài khoản và mật khẩu." }, 400);

        // 1. Primary: Unified Auth with manage.cham.info.vn & menu.cham.info.vn (Single Source of Truth)
        let authed = null;
        try {
          const authRes = await fetch("https://manage.cham.info.vn/api/pos/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: u, password: pw }),
          });
          const authData = await authRes.json().catch(() => ({}));
          if (authRes.ok && authData.authenticated) {
            if (authData.role !== "admin") {
              return jsonResp({ error: "Tài khoản nhân viên không có quyền truy cập Bot Fanpage (chỉ dành cho Admin: Nhung & Đức)." }, 403);
            }
            authed = { username: authData.user || u, name: authData.name || u, role: "admin" };
          } else if (authRes.status === 401) {
            return jsonResp({ error: "Sai tài khoản hoặc mật khẩu (dùng chung tài khoản Admin của manage.cham.info.vn)." }, 401);
          }
        } catch (_) {
          // Network fallback below if manage.cham.info.vn is temporarily unreachable
        }

        // 2. Fallback: Local Worker Secrets if manage.cham.info.vn is unreachable
        if (!authed) {
          const admins = { nhung: { name: "Nhung", pw: env.ADMIN_NHUNG_PASSWORD || "" }, duc: { name: "Đức", pw: env.ADMIN_DUC_PASSWORD || "" } };
          if (!admins[u] || !admins[u].pw || admins[u].pw !== pw) {
            return jsonResp({ error: "Sai tài khoản hoặc mật khẩu." }, 401);
          }
          authed = { username: u, name: admins[u].name, role: "admin" };
        }

        const tok = await signSession(env, authed);
        return jsonResp({ ok: true, user: { username: authed.username, name: authed.name } }, 200, { "Set-Cookie": `cham_bot_sess=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800` });
      }
      if (m === "POST" && p === "/api/auth/logout") {
        return jsonResp({ ok: true }, 200, { "Set-Cookie": "cham_bot_sess=; Path=/; HttpOnly; Secure; Max-Age=0" });
      }
      if (m === "GET" && p === "/api/auth/me") {
        const user = await verifySession(request, env);
        return user ? jsonResp({ authenticated: true, user }) : jsonResp({ authenticated: false }, 401);
      }

      if (p.startsWith("/api/")) {
        const admin = await verifySession(request, env);
        if (!admin) return jsonResp({ error: "Chưa đăng nhập" }, 401);

        if (m === "GET" && p === "/api/dashboard") {
          const state = await loadState(env);
          const menu = await loadLiveMenu(env);
          const today = vnTodayISO(env, 0);
          return jsonResp({
            today, now: vnNowHM(env), settings: state.settings, posts: state.posts.slice(0, 60),
            analytics: computeAnalytics(env, state),
            apiStatsToday: state.apiStats[today] || {}, providers: getProviderAvailability(env, state.settings),
            menuCount: menu.length, d1Connected: true, telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN),
          });
        }
        if (m === "POST" && p === "/api/analytics/sync") {
          const state = await loadState(env);
          const out = await syncPostMetrics(env, state);
          await saveState(env, state);
          return jsonResp({ ok: true, ...out, analytics: computeAnalytics(env, state) });
        }
        if (m === "POST" && p === "/api/analytics/send-report") {
          const state = await loadState(env);
          const out = await syncPostMetrics(env, state);
          await saveState(env, state);
          await sendAdmins(env, buildMorningReportMessage(env, state));
          return jsonResp({ ok: true, ...out });
        }
        if (m === "POST" && p === "/api/analytics/send-nightly") {
          const state = await loadState(env);
          const out = await syncPostMetrics(env, state);
          await saveState(env, state);
          await sendAdmins(env, await buildNightlyReportMessage(env, state));
          return jsonResp({ ok: true, ...out });
        }
        if (m === "PUT" && p === "/api/settings") {
          const body = await request.json().catch(() => ({}));
          const state = await loadState(env);
          if (body.channels && state.settings.channels) {
            const prev = state.settings.channels, next = body.channels;
            body.channels = {
              facebook: { enabled: next.facebook?.enabled !== false, pageId: next.facebook?.pageId ?? prev.facebook?.pageId ?? "", pageAccessToken: next.facebook?.pageAccessToken || prev.facebook?.pageAccessToken || "" },
              instagram: { enabled: Boolean(next.instagram?.enabled), userId: next.instagram?.userId ?? prev.instagram?.userId ?? "" },
              threads: { enabled: Boolean(next.threads?.enabled), userId: next.threads?.userId ?? prev.threads?.userId ?? "", accessToken: next.threads?.accessToken || prev.threads?.accessToken || "" },
              tiktok: { enabled: Boolean(next.tiktok?.enabled), accessToken: next.tiktok?.accessToken || prev.tiktok?.accessToken || "" },
            };
          }
          state.settings = { ...state.settings, ...body };
          await saveState(env, state);
          return jsonResp({ ok: true });
        }
        if (m === "POST" && p === "/api/providers/test") {
          const state = await loadState(env);
          const avail = getProviderAvailability(env, state.settings).filter((x) => x.configured);
          const results = await Promise.all(avail.map(async (prov) => {
            const t0 = Date.now();
            try {
              const txt = await invokeProvider(env, prov.id, "Trả lời ngắn gọn 1 câu tiếng Việt.", "Chào Chạm Coffee & Tea!");
              recordApiCall(env, state, prov.id, true);
              return { id: prov.id, label: prov.label, ok: true, ms: Date.now() - t0, sample: txt.slice(0, 80) };
            } catch (e) {
              recordApiCall(env, state, prov.id, false, e.message);
              return { id: prov.id, label: prov.label, ok: false, ms: Date.now() - t0, error: String(e.message).slice(0, 220) };
            }
          }));
          await saveState(env, state);
          return jsonResp({ ok: true, colo: request.cf?.colo || "unknown", results });
        }
        if (m === "POST" && p === "/api/topics/research") {
          const body = await request.json().catch(() => ({}));
          const state = await loadState(env);
          const count = Math.min(12, Math.max(3, Number(body.count) || 7));
          const focus = String(body.focus || "").trim();
          const { added, provider } = await researchTopicsWithAI(env, state, { count, focus });
          await saveState(env, state);
          const totalUnused = (state.settings.topicBacklog || []).filter((t) => !t.used).length;
          return jsonResp({ ok: true, addedCount: added.length, added, provider, totalUnused });
        }
        if (m === "POST" && p === "/api/posts/generate") {
          const body = await request.json().catch(() => ({}));
          const state = await loadState(env);
          const d = /^\d{4}-\d{2}-\d{2}$/.test(body.date || "") ? body.date : vnTodayISO(env, 0);
          const post = await createPost(env, state, { date: d, topic: String(body.topic || "").trim() });
          if (body.sendToTelegram) {
            for (const cid of authorizedChatIds(env)) post.telegramMsgId = await sendDraftTg(env, cid, post);
          }
          await saveState(env, state);
          return jsonResp({ ok: true, post }, 201);
        }
        if (m === "POST" && p === "/api/posts/generate-week") {
          const body = await request.json().catch(() => ({}));
          const state = await loadState(env);
          const created = [];
          for (let i = 0; i < 7; i++) {
            const d = vnTodayISO(env, i);
            if (state.posts.some((x) => x.date === d && ["scheduled", "published", "draft", "waiting_image"].includes(x.status))) continue;
            const post = await createPost(env, state, { date: d });
            if (body.sendToTelegram) {
              for (const cid of authorizedChatIds(env)) post.telegramMsgId = await sendDraftTg(env, cid, post);
            }
            created.push(post);
          }
          await saveState(env, state);
          return jsonResp({ ok: true, count: created.length, posts: created }, 201);
        }
        if (m === "PATCH" && p.startsWith("/api/posts/")) {
          const id = decodeURIComponent(p.slice("/api/posts/".length));
          const body = await request.json().catch(() => ({}));
          const state = await loadState(env);
          const post = state.posts.find((x) => x.id === id);
          if (!post) return jsonResp({ error: "Not found" }, 404);
          if (body.caption !== undefined) post.final.caption = String(body.caption);
          if (body.publishTime !== undefined) post.publishTime = String(body.publishTime);
          if (body.imageUrl !== undefined) post.imageUrl = String(body.imageUrl).trim();
          if (body.status !== undefined) post.status = String(body.status);
          post.updatedAt = new Date().toISOString();
          await saveState(env, state);
          return jsonResp({ ok: true, post });
        }
        if (m === "POST" && p.endsWith("/publish") && p.startsWith("/api/posts/")) {
          const id = decodeURIComponent(p.slice("/api/posts/".length, -"/publish".length));
          const state = await loadState(env);
          const post = state.posts.find((x) => x.id === id);
          if (!post) return jsonResp({ error: "Not found" }, 404);
          const out = await publishMulti(env, post, state.settings);
          post.status = "published"; post.publishResults = out;
          if (out.facebook) { post.fbPostId = out.facebook.fbPostId; post.fbPermalink = out.facebook.fbPermalink; }
          post.updatedAt = new Date().toISOString();
          await saveState(env, state);
          return jsonResp({ ok: true, post, results: out });
        }
        if (m === "DELETE" && p.startsWith("/api/posts/")) {
          const id = decodeURIComponent(p.slice("/api/posts/".length));
          const state = await loadState(env);
          state.posts = state.posts.filter((x) => x.id !== id);
          await saveState(env, state);
          return jsonResp({ ok: true });
        }
      }
      return jsonResp({ error: "Not found" }, 404);
    } catch (err) {
      return jsonResp({ error: err.message || "Internal error" }, 500);
    }
  },

  async scheduled(event, env, ctx) {
    const cron = event.cron;
    const state = await loadState(env);
    // Respect master pause switch — do nothing when paused
    if (state.settings?.botPaused) return;
    const today = vnTodayISO(env, 0);

    if (cron === "30 0 * * *") {
      // 07:30 VN: Daily draft (skip if already scheduled for today!)
      const existing = state.posts.find((p) => p.date === today && ["scheduled", "published"].includes(p.status));
      if (existing) {
        await sendAdmins(env, `☀️ <b>Chào buổi sáng!</b> Hôm nay (${today}) đã có bài duyệt sẵn: <i>${escHtml(existing.topic)}</i> · tự đăng lúc <b>${escHtml(existing.publishTime)}</b>.`);
        return;
      }
      const post = await createPost(env, state, { date: today });
      for (const cid of authorizedChatIds(env)) post.telegramMsgId = await sendDraftTg(env, cid, post);
      await saveState(env, state);
    } else if (cron === "0 16 * * *") {
      // 23:00 VN (16:00 UTC): Nightly Closing Report (Revenue + Cost + Expenses + Post Performance)
      await syncPostMetrics(env, state);
      await saveState(env, state);
      await sendAdmins(env, await buildNightlyReportMessage(env, state));
    } else if (cron === "0 2 * * *" || cron === "0 1 * * *") {
      // 09:00 VN (02:00 UTC): Sync live post metrics & send daily performance report to Telegram
      await syncPostMetrics(env, state);
      await saveState(env, state);
      await sendAdmins(env, buildMorningReportMessage(env, state));
    } else {
      // Every 30 min (08:00–21:30 VN): Auto-publish due scheduled posts
      const nowHM = vnNowHM(env);
      let changed = false;
      for (const p of state.posts) {
        if (p.date > today) continue;
        if (p.date === today && p.publishTime > nowHM) continue;
        if (p.status === "scheduled" && (p.imageFileId || p.imageUrl)) {
          try {
            const out = await publishMulti(env, p, state.settings);
            p.status = "published"; p.publishResults = out;
            if (out.facebook) { p.fbPostId = out.facebook.fbPostId; p.fbPermalink = out.facebook.fbPermalink; }
            p.updatedAt = new Date().toISOString(); changed = true;
            await sendAdmins(env, `🎉 <b>Đã tự động đăng bài ngày ${p.date}!</b>${p.fbPermalink ? `\n🔗 ${p.fbPermalink}` : ""}`);
          } catch (e) { await sendAdmins(env, `❌ <b>Lỗi đăng bài ${p.date}:</b> ${escHtml(e.message)}`); }
        } else if (p.status === "draft" || p.status === "waiting_image") {
          p.status = "missed"; p.updatedAt = new Date().toISOString(); changed = true;
          await sendAdmins(env, `⏰ <b>Bài ngày ${p.date} đã lỡ giờ (${p.publishTime})</b> vì chưa duyệt hoặc chưa có ảnh — hệ thống không tự đăng.`);
        }
      }
      if (changed) await saveState(env, state);
    }
  },
};
