// Configuration & Single Source of Truth for Chạm Coffee & Tea Fanpage Bot
import fs from "node:fs";
import path from "node:path";

// Minimal .env loader (zero external dependency)
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(k in process.env)) process.env[k] = v;
  }
}

export const CONFIG = {
  port: Number(process.env.PORT || 8080),
  baseUrl: (process.env.APP_BASE_URL || "https://bot.cham.info.vn").replace(/\/+$/, ""),
  tzOffsetHours: Number(process.env.TIMEZONE_OFFSET_HOURS || 7),

  auth: {
    sessionSecret: process.env.SESSION_SECRET || "cham-bot-dev-secret-change-me",
    cronSecret: process.env.CRON_SECRET || "cham-cron-dev-secret",
    admins: {
      nhung: { name: "Nhung", password: process.env.ADMIN_NHUNG_PASSWORD || "cham2026" },
      duc:   { name: "Đức",   password: process.env.ADMIN_DUC_PASSWORD   || "cham2026" },
    },
  },

  ai: {
    geminiKey: process.env.GEMINI_API_KEY || "",
    geminiModels: String(process.env.GEMINI_MODEL || "gemini-4-hydrogen,gemini-3-flash-preview,gemini-3.5-flash-lite").split(",").map((s) => s.trim()).filter(Boolean),
    groqKey: process.env.GROQ_API_KEY || "",
    groqModels: String(process.env.GROQ_MODEL || "openai/gpt-oss-120b,qwen/qwen3.8-27b").split(",").map((s) => s.trim()).filter(Boolean),
    nvidiaKey: process.env.NVIDIA_API_KEY || "",
    nvidiaModels: String(process.env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct,qwen/qwen2.5-72b-instruct").split(",").map((s) => s.trim()).filter(Boolean),
    openrouterKey: process.env.OPENROUTER_API_KEY || "",
    openrouterModel: process.env.OPENROUTER_MODEL || "openrouter/free",
    cfAccountId: process.env.CF_ACCOUNT_ID || "",
    cfApiToken: process.env.CF_API_TOKEN || "",
    cfAiModel: process.env.CF_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  },

  d1: {
    accountId: process.env.CF_ACCOUNT_ID || "",
    apiToken: process.env.CF_API_TOKEN || "",
    databaseId: process.env.CF_D1_DATABASE_ID || "",
  },

  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || "",
    webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || "",
    allowedIds: String(process.env.TELEGRAM_ALLOWED_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    hiddenAdminIds: String(process.env.TELEGRAM_HIDDEN_ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  },

  facebook: {
    pageId: process.env.FB_PAGE_ID || "",
    pageAccessToken: process.env.FB_PAGE_ACCESS_TOKEN || "",
  },
  instagram: {
    userId: process.env.IG_USER_ID || "",
  },
  threads: {
    userId: process.env.THREADS_USER_ID || "",
    accessToken: process.env.THREADS_ACCESS_TOKEN || "",
  },
  tiktok: {
    accessToken: process.env.TIKTOK_ACCESS_TOKEN || "",
  },
};

export const CHAM_BRAND = {
  name: "Chạm Coffee & Tea",
  address: "31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM",
  hotline: "0777 447 110",
  zaloUrl: "https://zalo.me/0777447110",
  website: "cham.info.vn",
  hours: "07:00 – 22:00 (Thứ 2 – Chủ Nhật)",
  tagline: "Sống là Chạm.",
  taglineExt: "Sống là Chạm — Chạm vị đậm, chậm nhịp yên.",
  coffeeKey: "Cà phê thủ công Đắk Lắk (Tây Nguyên)",
  matchaKey: "100% Matcha Shizuoka nguyên chất — Không pha trộn matcha khác",
  colors: ["#0B4F8A (Ocean Blue)", "#DCE6C9 (Matcha Mist)", "#111315 (Ink Black)", "#FFFFFF (Pure White)", "#F5F7FA (Sea Mist)"],
  cupRule: "Toàn bộ ly lạnh dùng nắp bằng (flat lid), không dùng nắp bán cầu (dome lid)",
  forbiddenTerms: ["Cầu Đất", "cầu đất", "Coffee Kem Muối", "coffee kem muối", "cà phê kem muối"],
};

// Live-synced 16-drink fallback (automatically overridden when Cloudflare D1 is connected)
export const FALLBACK_MENU = [
  { name: "Coffee Đen Đá",             group: "Cà phê",       sellPrice: 15000, sellPriceM: 18000, sellPriceL: 22000 },
  { name: "Coffee Sữa Đá",             group: "Cà phê",       sellPrice: 18000, sellPriceM: 22000, sellPriceL: 27000 },
  { name: "Bạc xỉu",                   group: "Cà phê",       sellPrice: 20000, sellPriceM: 25000, sellPriceL: 30000 },
  { name: "Trà đào",                   group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà bưởi",                  group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà dâu",                   group: "Trà trái cây", sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà nhãn",                  group: "Trà trái cây", sellPrice: 25000, sellPriceM: 32000, sellPriceL: 38000 },
  { name: "Trà vải hoa hồng",          group: "Trà trái cây", sellPrice: 25000, sellPriceM: 32000, sellPriceL: 38000 },
  { name: "Hồng trà sữa",              group: "Trà sữa",      sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Trà sữa chuối",             group: "Trà sữa",      sellPrice: 25000, sellPriceM: 30000, sellPriceL: 36000 },
  { name: "Sữa chuối",                 group: "Sữa & Cacao",  sellPrice: 29000, sellPriceM: 36000, sellPriceL: 44000 },
  { name: "Sữa tươi bơ",               group: "Sữa & Cacao",  sellPrice: 29000, sellPriceM: 35000, sellPriceL: 42000 },
  { name: "Sữa tươi cacao",            group: "Sữa & Cacao",  sellPrice: 29000, sellPriceM: 35000, sellPriceL: 42000 },
  { name: "Sữa tươi oreo phô mai dằm", group: "Sữa & Cacao",  sellPrice: 32000, sellPriceM: 38000, sellPriceL: 45000 },
  { name: "Matcha latte",              group: "Matcha",       sellPrice: 29000, sellPriceM: 35000, sellPriceL: 45000 },
  { name: "Matcha latte chuối",        group: "Matcha",       sellPrice: 32000, sellPriceM: 39000, sellPriceL: 49000 },
];

export function vnTodayISO(addDays = 0) {
  const now = new Date(Date.now() + CONFIG.tzOffsetHours * 3600 * 1000 + addDays * 86400 * 1000);
  return now.toISOString().slice(0, 10);
}

export function vnNowHM() {
  const now = new Date(Date.now() + CONFIG.tzOffsetHours * 3600 * 1000);
  return now.toISOString().slice(11, 16);
}
