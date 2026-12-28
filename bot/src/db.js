// Persistent Storage: Cloudflare D1 REST API (Production) + Local JSON Fallback (Dev)
import fs from "node:fs";
import path from "node:path";
import { CONFIG, FALLBACK_MENU } from "./config.js";

const LOCAL_FILE = path.resolve(process.cwd(), "data", "bot-state.json");

const DEFAULT_SETTINGS = {
  draftTime: "07:30",
  reportTime: "08:00",
  defaultPublishTime: "11:00",
  providerOrder: ["gemini", "groq", "nvidia", "openrouter", "cloudflare"],
  enabledProviders: { gemini: true, groq: true, nvidia: true, openrouter: true, cloudflare: true },
  channels: {
    facebook:  { enabled: true,  pageId: "", pageAccessToken: "" },
    instagram: { enabled: false, userId: "" },
    threads:   { enabled: false, userId: "", accessToken: "" },
    tiktok:    { enabled: false, accessToken: "" },
  },
  guideline: [
    "Giọng văn tối giản, gần gũi, tinh tế như người bạn có gu rủ đi uống nước; xưng 'Chạm' – 'bạn'.",
    "Mở bài 2 dòng đầu phải đánh trúng bối cảnh thật (trưa nắng TP.HCM, chiều buồn ngủ văn phòng, thèm matcha nguyên chất).",
    "Độ dài 120–220 chữ, chia đoạn ngắn dễ đọc trên điện thoại, tối đa 2–3 emoji.",
    "Tuyệt đối tránh văn sáo rỗng kiểu AI ('không chỉ là X mà còn là Y', 'đừng bỏ lỡ', 'hãy đến và trải nghiệm').",
    "Khi nhắc Matcha phải nhấn key: 100% Matcha Shizuoka nguyên chất — Không pha trộn matcha khác.",
    "Khi nhắc Cà phê chỉ ghi Đắk Lắk — tuyệt đối cấm từ 'Cầu Đất'."
  ].join("\n"),
  samplePosts: [
    "3 giờ chiều ở Nguyễn Văn Cừ, mắt bắt đầu díu mà việc vẫn còn nửa trang.\nMột ly Bạc Xỉu 3 tầng lạnh buốt — sữa tươi Dalat Milk béo nhẹ, cà phê Đắk Lắk đậm vừa đủ tỉnh táo, giá chỉ 20K (Size S) hoặc 25K (Size M).\nGhé Chạm làm một ngụm rồi chạy tiếp nha.\n📍 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM · Zalo đặt nhanh: 0777 447 110"
  ],
  contentMix: [
    { pillar: "Bán hàng & Món nổi bật", ratio: 40 },
    { pillar: "Kiến thức Đắk Lắk & 100% Matcha Shizuoka", ratio: 30 },
    { pillar: "Tương tác & Đời sống Sài Gòn – TP.HCM", ratio: 20 },
    { pillar: "Ưu đãi & Dịp lễ / Thời tiết", ratio: 10 }
  ],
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

function hasD1() {
  return Boolean(CONFIG.d1.accountId && CONFIG.d1.apiToken && CONFIG.d1.databaseId);
}

async function d1Query(sql, params = []) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${CONFIG.d1.accountId}/d1/database/${CONFIG.d1.databaseId}/query`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${CONFIG.d1.apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(`D1 error: ${JSON.stringify(json.errors || res.statusText)}`);
  }
  return json.result?.[0]?.results || [];
}

let d1Ready = false;
async function ensureD1Tables() {
  if (d1Ready || !hasD1()) return;
  await d1Query(`
    CREATE TABLE IF NOT EXISTS social_bot_state (
      key TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  d1Ready = true;
}

function emptyState() {
  return {
    settings: structuredClone(DEFAULT_SETTINGS),
    posts: [],         // { id, date, publishTime, pillar, topic, status, writers:[], final:{...}, imageFileId, imageUrl, fbPostId, fbPermalink, metrics:{}, telegramMsgId, createdAt, updatedAt }
    apiStats: {},      // { "2026-12-15": { gemini: { ok, err }, groq: ... } }
    pendingEdit: {},   // { [chatId]: postId }
    reports: [],
  };
}

export async function loadState() {
  if (hasD1()) {
    try {
      await ensureD1Tables();
      const rows = await d1Query("SELECT payload FROM social_bot_state WHERE key = 'main'");
      if (rows.length && rows[0].payload) {
        const parsed = JSON.parse(rows[0].payload);
        return { ...emptyState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) } };
      }
      return emptyState();
    } catch (err) {
      console.error("[DB] D1 load failed, falling back to local:", err.message);
    }
  }
  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, "utf8"));
      return { ...emptyState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) } };
    }
  } catch (err) {
    console.error("[DB] Local load failed:", err.message);
  }
  return emptyState();
}

export async function saveState(state) {
  const payload = JSON.stringify(state);
  if (hasD1()) {
    await ensureD1Tables();
    await d1Query(
      "INSERT INTO social_bot_state (key, payload, updated_at) VALUES ('main', ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP",
      [payload]
    );
    return;
  }
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(state, null, 2), "utf8");
}

// Read live 16-drink S/M/L menu directly from Chạm's manage.cham.info.vn D1 database!
export async function loadLiveMenu() {
  if (!hasD1()) return FALLBACK_MENU;
  try {
    const rows = await d1Query("SELECT payload FROM costing_state WHERE key = 'main'");
    if (rows.length && rows[0].payload) {
      const data = JSON.parse(rows[0].payload);
      if (Array.isArray(data.recipes) && data.recipes.length > 0) {
        return data.recipes.map((r) => ({
          name: r.name,
          group: r.group || "Khác",
          sellPrice: Number(r.sellPrice) || 0,
          sellPriceM: Number(r.sellPriceM) || 0,
          sellPriceL: Number(r.sellPriceL) || 0,
        }));
      }
    }
  } catch (err) {
    console.warn("[DB] loadLiveMenu fallback:", err.message);
  }
  return FALLBACK_MENU;
}

export function recordApiCall(state, provider, ok, errorMsg = "") {
  const day = new Date(Date.now() + CONFIG.tzOffsetHours * 3600 * 1000).toISOString().slice(0, 10);
  if (!state.apiStats[day]) state.apiStats[day] = {};
  if (!state.apiStats[day][provider]) state.apiStats[day][provider] = { ok: 0, err: 0, lastError: "" };
  if (ok) {
    state.apiStats[day][provider].ok += 1;
  } else {
    state.apiStats[day][provider].err += 1;
    state.apiStats[day][provider].lastError = String(errorMsg).slice(0, 180);
  }
}
