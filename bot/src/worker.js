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
  address: "31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5",
  hotline: "0777 447 110",
  zaloUrl: "https://zalo.me/0777447110",
  website: "cham.info.vn",
  hours: "07:00 – 22:00 (Thứ 2 – Chủ Nhật)",
  tagline: "Sống là Chạm.",
  taglineExt: "Sống là Chạm — Chạm vị đậm, chậm nhịp yên.",
  coffeeKey: "Cà phê thủ công Đắk Lắk (Tây Nguyên)",
  matchaKey: "100% Matcha Uji nguyên chất — Không pha trộn matcha khác",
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

const DEFAULT_SETTINGS = {
  draftTime: "07:30",
  reportTime: "08:00",
  defaultPublishTime: "11:00",
  providerOrder: ["gemini", "groq", "nvidia", "openrouter", "cloudflare"],
  enabledProviders: { gemini: true, groq: true, nvidia: true, openrouter: true, cloudflare: true },
  channels: {
    facebook: { enabled: true, pageId: "", pageAccessToken: "" },
    instagram: { enabled: false, userId: "" },
    threads: { enabled: false, userId: "", accessToken: "" },
    tiktok: { enabled: false, accessToken: "" },
  },
  guideline: [
    "Giọng văn tối giản, gần gũi, tinh tế như người bạn có gu rủ đi uống nước; xưng 'Chạm' – 'bạn'.",
    "Mở bài 2 dòng đầu phải đánh trúng bối cảnh thật (trưa nắng Quận 5, chiều buồn ngủ văn phòng, thèm matcha nguyên chất).",
    "Độ dài 120–210 chữ, chia đoạn ngắn dễ đọc trên điện thoại, tối đa 2–3 emoji.",
    "Tuyệt đối tránh văn sáo rỗng kiểu AI ('không chỉ là X mà còn là Y', 'đừng bỏ lỡ', 'hãy đến và trải nghiệm').",
    "Khi nhắc Matcha phải nhấn key: 100% Matcha Uji nguyên chất — Không pha trộn matcha khác.",
    "Khi nhắc Cà phê chỉ ghi Đắk Lắk — tuyệt đối cấm từ 'Cầu Đất'."
  ].join("\n"),
  samplePosts: [
    "3 giờ chiều ở Nguyễn Văn Cừ, mắt bắt đầu díu mà việc vẫn còn nửa trang.\nMột ly Bạc Xỉu 3 tầng lạnh buốt — sữa tươi Dalat Milk béo nhẹ, cà phê Đắk Lắk đậm vừa đủ tỉnh táo, giá chỉ 20K (Size S) hoặc 25K (Size M).\nGhé Chạm làm một ngụm rồi chạy tiếp nha.\n📍 31 Nguyễn Văn Cừ, Q.5 · Zalo đặt nhanh: 0777 447 110"
  ],
  topicBacklog: [
    { topic: "Vì sao Chạm chọn 100% Matcha Uji không pha trộn dù giá vốn cao hơn?", pillar: "Kiến thức Đắk Lắk & 100% Matcha Uji", used: false },
    { topic: "Cà phê Đắk Lắk chỉ từ 15K: Gu sáng nhanh gọn cho dân văn phòng & sinh viên Q.5", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Trưa nóng Sài Gòn: Chọn Trà Bưởi thanh mát hay Trà Vải Hoa Hồng thơm dịu?", pillar: "Tương tác & Đời sống Quận 5", used: false },
    { topic: "Sữa Tươi Bơ foam sánh mịn — món best-seller cho buổi chiều cần nạp năng lượng", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Hậu trường đánh tay Matcha Uji bằng chổi Chasen cho từng ly tại Chạm", pillar: "Kiến thức Đắk Lắk & 100% Matcha Uji", used: false },
    { topic: "Team béo ngậy không thể bỏ qua: Sữa tươi Oreo Phô Mai Dằm & Trà Sữa Chuối", pillar: "Bán hàng & Món nổi bật", used: false },
    { topic: "Chủ Nhật chậm nhịp: Ngồi Chạm làm ly Matcha Latte Chuối 2 tầng cực êm", pillar: "Tương tác & Đời sống Quận 5", used: false }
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
    return {
      ...emptyState(),
      ...p,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(p.settings || {}),
        channels: {
          facebook: { ...DEFAULT_SETTINGS.channels.facebook, ...(p.settings?.channels?.facebook || {}) },
          instagram: { ...DEFAULT_SETTINGS.channels.instagram, ...(p.settings?.channels?.instagram || {}) },
          threads: { ...DEFAULT_SETTINGS.channels.threads, ...(p.settings?.channels?.threads || {}) },
          tiktok: { ...DEFAULT_SETTINGS.channels.tiktok, ...(p.settings?.channels?.tiktok || {}) },
        },
      },
    };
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
  if (ok) state.apiStats[day][provider].ok += 1;
  else { state.apiStats[day][provider].err += 1; state.apiStats[day][provider].lastError = String(err).slice(0, 160); }
}

// ===== 5 FREE AI PROVIDERS + COUNCIL ENGINE =====
function getProviderAvailability(env, settings) {
  const labels = {
    gemini: "Google AI Studio (Gemini 4 / 3 Flash)",
    groq: "Groq (GPT-OSS-120B / Qwen3.8)",
    nvidia: "NVIDIA NIM Free (Llama 3.3 70B)",
    openrouter: "OpenRouter Free (Auto-Router)",
    cloudflare: "Cloudflare Workers AI (Built-in)",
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

async function callOpenAICompat(endpoint, apiKey, model, sys, usr, extra = {}) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...extra },
    body: JSON.stringify({ model, temperature: 0.82, max_tokens: 1600, messages: [{ role: "system", content: sys }, { role: "user", content: usr }] }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${j.error?.message || res.statusText}`);
  const txt = j.choices?.[0]?.message?.content?.trim();
  if (!txt) throw new Error("Empty response");
  return txt;
}

async function invokeProvider(env, id, sys, usr, thinking = false) {
  if (id === "gemini") {
    const models = String(env.GEMINI_MODEL || "gemini-4-hydrogen,gemini-3-flash-preview,gemini-3.5-flash-lite").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: usr }] }], generationConfig: { temperature: thinking ? 0.7 : 0.85, maxOutputTokens: 2048 } }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(`Gemini(${m}) ${res.status}: ${j.error?.message || res.statusText}`);
        const txt = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n").trim();
        if (txt) return txt;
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
    const models = String(env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct,qwen/qwen2.5-72b-instruct").split(",").map((s) => s.trim()).filter(Boolean);
    let lastErr;
    for (const m of models) {
      try { return await callOpenAICompat("https://integrate.api.nvidia.com/v1/chat/completions", env.NVIDIA_API_KEY, m, sys, usr); }
      catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("NVIDIA failed");
  }
  if (id === "openrouter") {
    return callOpenAICompat("https://openrouter.ai/api/v1/chat/completions", env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL || "openrouter/free", sys, usr, { "HTTP-Referer": env.APP_BASE_URL || "https://bot.cham.info.vn", "X-Title": "Cham Bot" });
  }
  if (id === "cloudflare") {
    if (!env.AI) throw new Error("Workers AI binding not configured");
    const out = await env.AI.run(env.CF_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: [{ role: "system", content: sys }, { role: "user", content: usr }],
      max_tokens: 1400,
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
function checkGuardrails(text) {
  const issues = [];
  const lower = String(text || "").toLowerCase();
  for (const bad of CHAM_BRAND.forbiddenTerms) if (lower.includes(bad.toLowerCase())) issues.push(`Từ cấm: "${bad}"`);
  for (const t of ["không chỉ là", "mà còn là", "đừng bỏ lỡ", "hãy đến và trải nghiệm"]) if (lower.includes(t)) issues.push(`Văn AI: "${t}"`);
  return issues;
}
function parseFinal(raw, topic) {
  try {
    const o = JSON.parse(stripJson(raw));
    return {
      title: String(o.title || topic).trim(),
      caption: String(o.caption || raw).trim(),
      igCaption: String(o.igCaption || o.caption || raw).trim(),
      threadsCaption: String(o.threadsCaption || o.title || raw).trim().slice(0, 480),
      tiktokCaption: String(o.tiktokCaption || o.title || raw).trim(),
      hashtags: Array.isArray(o.hashtags) ? o.hashtags.map(String) : ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: String(o.cta || "Ghé Chạm tại 31 Nguyễn Văn Cừ, Q.5 · Zalo 0777 447 110.").trim(),
      imagePrompt: String(o.imagePrompt || "Minimalist 4:5 beverage photography for Cham Coffee & Tea, clear cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A & Matcha Mist #DCE6C9.").trim(),
      angle: String(o.angle || "Tổng hợp từ Hội đồng AI").trim(),
    };
  } catch (_) {
    return {
      title: topic, caption: String(raw || "").trim(), igCaption: String(raw || "").trim(),
      threadsCaption: String(topic).slice(0, 480), tiktokCaption: String(topic),
      hashtags: ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: "Ghé Chạm 31 Nguyễn Văn Cừ, Q.5 · Zalo 0777 447 110.",
      imagePrompt: "Minimalist 4:5 beverage photography for Cham Coffee & Tea, clear cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A & Matcha Mist #DCE6C9.",
      angle: "Biên tập trực tiếp",
    };
  }
}

async function runAICouncil(env, { state, menu, date, topic, pillar, editInstruction = "", previousCaption = "" }) {
  const menuTxt = menu.map((m) => `- ${m.name} (${m.group}): S ${Math.round(m.sellPrice / 1000)}K · M ${Math.round(m.sellPriceM / 1000)}K · L ${Math.round(m.sellPriceL / 1000)}K`).join("\n");
  const recent = (state.posts || []).slice(0, 30).map((p) => `- ${p.date}: ${p.topic}`).join("\n") || "(Chưa có bài cũ)";
  const brandBlock = `THÔNG TIN CHÍNH THỨC QUÁN (CHÍNH XÁC 100%):
- ${CHAM_BRAND.name} · ${CHAM_BRAND.address} · Hotline/Zalo: ${CHAM_BRAND.hotline} · ${CHAM_BRAND.website} · ${CHAM_BRAND.hours}
- Tagline: "${CHAM_BRAND.tagline}" / "${CHAM_BRAND.taglineExt}"
- Cà phê: ${CHAM_BRAND.coffeeKey} (CẤM từ "Cầu Đất")
- Matcha (BẮT BUỘC): ${CHAM_BRAND.matchaKey}
- Menu 16 món (S 360ml / M 500ml / L 700ml; Topping +5K, Phô mai tươi +7K):
${menuTxt}

GUIDELINE:
${state.settings.guideline}

BÀI MẪU:
${(state.settings.samplePosts || []).join("\n---\n")}

30 BÀI GẦN NHẤT (TRÁNH TRÙNG):
${recent}`;

  if (editInstruction && previousCaption) {
    const sys = `Bạn là Tổng Biên Tập ${CHAM_BRAND.name}. Sửa bài theo yêu cầu, trả về JSON thuần: {"title":"...","caption":"...","igCaption":"...","threadsCaption":"...","tiktokCaption":"...","hashtags":[...],"cta":"...","imagePrompt":"...","angle":"Chỉnh sửa theo yêu cầu"}`;
    const out = await callWithFallback(env, state, ["gemini", "groq", "nvidia", "openrouter", "cloudflare"], sys, `${brandBlock}\n\nBÀI CŨ:\n${previousCaption}\n\nYÊU CẦU SỬA:\n${editInstruction}`, true);
    const fin = parseFinal(out.text, topic);
    fin.editorProvider = out.label;
    fin.guardrails = checkGuardrails(fin.caption);
    return { writers: [], final: fin };
  }

  const specs = [
    { role: "Writer 1 · Cảm xúc & Brand", preferred: ["gemini", "nvidia", "groq", "openrouter", "cloudflare"], angle: "Góc độ CẢM XÚC ĐỜI SỐNG & STORYTELLING nhẹ nhàng, đúng nhịp 'Sống là Chạm'." },
    { role: "Writer 2 · Hook & CTA Sắc", preferred: ["groq", "gemini", "nvidia", "openrouter", "cloudflare"], angle: "Góc độ HOOK 2 DÒNG ĐẦU DỪNG LƯỚT Facebook, đoạn ngắn gọn, CTA tự nhiên." },
    { role: "Writer 3 · Nguyên Liệu & Gu", preferred: ["nvidia", "openrouter", "cloudflare", "groq", "gemini"], angle: "Góc độ CHUYÊN SÂU NGUYÊN LIỆU (cà phê Đắk Lắk, 100% Matcha Uji không pha trộn), giọng barista chia sẻ thật." },
  ];

  const writers = await Promise.all(specs.map(async (w) => {
    const sys = `Copywriter cho ${CHAM_BRAND.name}. ${w.angle} Cấm văn sáo rỗng AI. Chỉ trả về bài viết tiếng Việt (120–190 chữ).`;
    try {
      const out = await callWithFallback(env, state, w.preferred, sys, `${brandBlock}\n\nNGÀY: ${date}\nNHÓM: ${pillar}\nCHỦ ĐỀ: ${topic}`);
      return { role: w.role, provider: out.label, draft: out.text, ok: true };
    } catch (e) { return { role: w.role, provider: "Lỗi", draft: "", ok: false, error: e.message }; }
  }));

  const valid = writers.filter((w) => w.ok && w.draft);
  if (!valid.length) throw new Error(writers.map((w) => `${w.role}: ${w.error}`).join(" | "));

  const draftsBlock = valid.map((w, i) => `=== BẢN ${i + 1} (${w.role} — ${w.provider}) ===\n${w.draft}`).join("\n\n");
  const edSys = `Bạn là AI ĐẦU NÃO (Tổng Biên Tập) của ${CHAM_BRAND.name}.
Đọc 3 bản nháp → chọn điểm hay nhất ghép thành 1 BẢN FINAL xuất sắc (xóa sạch văn AI sáo rỗng, đúng 100% bảng giá D1, CẤM "Cầu Đất" & "Coffee Kem Muối", nhấn 100% Matcha Uji nếu nói Matcha) + viết biến thể ngắn cho Instagram, Threads, TikTok Ảnh + Prompt ảnh tiếng Anh 4:5 (Ocean Blue #0B4F8A, Matcha Mist #DCE6C9, ly nắp bằng FLAT LID - NO dome lid).
Trả về DUY NHẤT 1 JSON hợp lệ:
{"title":"...","caption":"...","igCaption":"...","threadsCaption":"...","tiktokCaption":"...","hashtags":["#ChamCoffeeAndTea","#SongLaCham","#Quan5"],"cta":"...","imagePrompt":"...","angle":"..."}`;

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
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  return r.json().catch(() => null);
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

  const sys = `Bạn là Giám Đốc Nội Dung & Nghiên Cứu Thị Trường F&B cho ${CHAM_BRAND.name} (${CHAM_BRAND.address}, gần ĐH Sư Phạm, KHTN, ĐH Sài Gòn, dân văn phòng Quận 5/Quận 1).
Nhiệm vụ: Tự research bối cảnh thực tế (thời điểm ${today}, thời tiết/nhịp sống Sài Gòn Quận 5, hành vi sinh viên & dân văn phòng, tâm lý mua mang đi/đặt Zalo) để đề xuất đúng ${count} CHỦ ĐỀ BÀI VIẾT MỚI hoàn toàn, sắc nét, dễ chuyển đổi ra đơn.
QUY TẮC BẮT BUỘC:
- Cà phê CHỈ ghi Đắk Lắk (TUYỆT ĐỐI CẤM từ "Cầu Đất").
- Đã bỏ Coffee Kem Muối (TUYỆT ĐỐI CẤM nhắc).
- Khi nhắc Matcha phải bám key: "${CHAM_BRAND.matchaKey}".
- Rải đều 4 trụ cột: "Bán hàng & Món nổi bật", "Kiến thức Đắk Lắk & 100% Matcha Uji", "Tương tác & Đời sống Quận 5", "Ưu đãi & Dịp lễ / Thời tiết".
- KHÔNG lặp lại bất kỳ ý tưởng nào trong danh sách đã có.
Trả về ĐÚNG JSON thuần (không markdown thừa):
{"topics":[{"topic":"Tiêu đề chủ đề cụ thể, hấp dẫn","pillar":"Tên 1 trong 4 trụ cột","hook":"Góc mở bài 1 câu đánh trúng insight","targetDrink":"Tên món chính từ menu"}]}`;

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
  return { topic: "100% Matcha Uji nguyên chất không pha trộn & Cà phê Đắk Lắk từ 15K tại Chạm Q.5", pillar: "Bán hàng & Món nổi bật" };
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

  const state = await loadState(env);

  if (cb) {
    const [act, pid] = String(cb.data || "").split(":");
    await tgCall(env, "answerCallbackQuery", { callback_query_id: cb.id });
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
    await tgCall(env, "sendMessage", { chat_id: chatId, text: `🔍 AI đang tự research bối cảnh Q.5 & menu live để sinh 7 chủ đề mới${focus ? ` (${focus})` : ""}...` });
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
    if (!idea) { await tgCall(env, "sendMessage", { chat_id: chatId, text: "👉 Nhập kèm ý tưởng, VD: /bai_nong Trời mưa Q.5 uống Matcha nóng" }); return; }
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "⚡ Đang viết bài nóng trong ~15 giây..." });
    const post = await createPost(env, state, { date: vnTodayISO(env, 0), topic: idea, pillar: "Tin nóng" });
    post.telegramMsgId = await sendDraftTg(env, chatId, post);
    await saveState(env, state);
  } else if (text === "/lich") {
    const list = state.posts.filter((p) => p.date >= vnTodayISO(env, 0) && p.status !== "skipped").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10);
    const ic = { draft: "🟡 Chờ duyệt", waiting_image: "🖼️ Chờ ảnh", scheduled: "🟢 Sẵn sàng", published: "✅ Đã đăng", missed: "🔴 Lỡ giờ" };
    const body = list.length ? list.map((p) => `• <b>${p.date} (${p.publishTime})</b> — ${ic[p.status] || p.status}\n  <i>${escHtml(p.topic)}</i>`).join("\n") : "Chưa có bài. Gõ /len_tuan để tạo!";
    await tgCall(env, "sendMessage", { chat_id: chatId, parse_mode: "HTML", text: `📅 <b>HÀNG CHỜ CHẠM</b>\n\n${body}` });
  }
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
            apiStatsToday: state.apiStats[today] || {}, providers: getProviderAvailability(env, state.settings),
            menuCount: menu.length, d1Connected: true, telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN),
          });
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
    } else if (cron === "0 1 * * *") {
      // 08:00 VN: Morning report
      const pubCount = state.posts.filter((p) => p.status === "published").length;
      const schedCount = state.posts.filter((p) => p.status === "scheduled").length;
      const todayPost = state.posts.find((p) => p.date === today && p.status !== "skipped");
      await sendAdmins(env, `📊 <b>BÁO CÁO SÁNG CHẠM (${today})</b>\n• Đã đăng: <b>${pubCount}</b> · Đang chờ đăng: <b>${schedCount}</b>\n• Hôm nay: <b>${todayPost ? escHtml(`${todayPost.topic} [${todayPost.status}]`) : "Chưa có bài"}</b>\n🌐 ${escHtml(env.APP_BASE_URL || "https://bot.cham.info.vn")}`);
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
