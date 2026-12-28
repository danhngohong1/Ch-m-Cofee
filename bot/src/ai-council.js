// Multi-AI Council Engine: 3 Parallel Writers + 1 Chief Editor + 4-Provider Legitimate Fallback
import { CONFIG, CHAM_BRAND } from "./config.js";
import { recordApiCall } from "./db.js";

function formatMenuForPrompt(menu) {
  return menu
    .map((m) => `- ${m.name} (${m.group}): Size S ${Math.round(m.sellPrice / 1000)}K · Size M ${Math.round(m.sellPriceM / 1000)}K · Size L ${Math.round(m.sellPriceL / 1000)}K`)
    .join("\n");
}

function stripJsonFences(text) {
  const s = String(text || "").trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = s.indexOf("{");
  const lastBrace = s.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) return s.slice(firstBrace, lastBrace + 1);
  return s;
}

function checkGuardrails(text) {
  const issues = [];
  const lower = String(text || "").toLowerCase();
  for (const bad of CHAM_BRAND.forbiddenTerms) {
    if (lower.includes(bad.toLowerCase())) issues.push(`Chứa từ cấm: "${bad}"`);
  }
  const aiTells = ["không chỉ là", "mà còn là", "đừng bỏ lỡ", "hãy đến và trải nghiệm"];
  for (const tell of aiTells) {
    if (lower.includes(tell)) issues.push(`Cụm văn sáo rỗng kiểu AI: "${tell}"`);
  }
  return issues;
}

// ===== INDIVIDUAL PROVIDER ADAPTERS (NATIVE FETCH) =====
async function callGemini(systemPrompt, userPrompt, { thinking = false } = {}) {
  if (!CONFIG.ai.geminiKey) throw new Error("Missing GEMINI_API_KEY");
  let lastErr = null;
  for (const model of CONFIG.ai.geminiModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(CONFIG.ai.geminiKey)}`;
      const body = {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: thinking ? 0.7 : 0.85,
          maxOutputTokens: 2048,
        },
      };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`Gemini(${model}) ${res.status}: ${json.error?.message || res.statusText}`);
      const text = (json.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n").trim();
      if (!text) throw new Error(`Gemini(${model}) empty response`);
      return text;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Gemini failed");
}

async function callOpenAICompat(endpoint, apiKey, model, systemPrompt, userPrompt, extraHeaders = {}) {
  if (!apiKey) throw new Error(`Missing API key for ${endpoint}`);
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      temperature: 0.85,
      max_tokens: 1600,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`API ${res.status}: ${json.error?.message || res.statusText}`);
  const text = json.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty model response");
  return text;
}

async function callGroq(systemPrompt, userPrompt) {
  let lastErr = null;
  for (const model of CONFIG.ai.groqModels) {
    try {
      return await callOpenAICompat(
        "https://api.groq.com/openai/v1/chat/completions",
        CONFIG.ai.groqKey,
        model,
        systemPrompt,
        userPrompt
      );
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Groq failed");
}

async function callNvidia(systemPrompt, userPrompt) {
  if (!CONFIG.ai.nvidiaKey) throw new Error("Missing NVIDIA_API_KEY");
  let lastErr = null;
  for (const model of CONFIG.ai.nvidiaModels) {
    try {
      return await callOpenAICompat(
        "https://integrate.api.nvidia.com/v1/chat/completions",
        CONFIG.ai.nvidiaKey,
        model,
        systemPrompt,
        userPrompt
      );
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("NVIDIA NIM failed");
}

async function callOpenRouter(systemPrompt, userPrompt) {
  return callOpenAICompat(
    "https://openrouter.ai/api/v1/chat/completions",
    CONFIG.ai.openrouterKey,
    CONFIG.ai.openrouterModel,
    systemPrompt,
    userPrompt,
    { "HTTP-Referer": CONFIG.baseUrl, "X-Title": "Cham Coffee & Tea Fanpage Bot" }
  );
}

async function callCloudflareAI(systemPrompt, userPrompt) {
  if (!CONFIG.ai.cfAccountId || !CONFIG.ai.cfApiToken) throw new Error("Missing CF_ACCOUNT_ID / CF_API_TOKEN");
  const url = `https://api.cloudflare.com/client/v4/accounts/${CONFIG.ai.cfAccountId}/ai/run/${CONFIG.ai.cfAiModel}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${CONFIG.ai.cfApiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 1400,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) throw new Error(`Cloudflare AI ${res.status}: ${JSON.stringify(json.errors || res.statusText)}`);
  const text = json.result?.response?.trim();
  if (!text) throw new Error("Cloudflare AI empty response");
  return text;
}

const ADAPTERS = {
  gemini:     { label: "Google AI Studio (Gemini 4 / 3 Flash)", fn: callGemini },
  groq:       { label: "Groq (GPT-OSS-120B / Qwen3.8)",         fn: callGroq },
  nvidia:     { label: "NVIDIA NIM Free (Llama 3.3 70B)",       fn: callNvidia },
  openrouter: { label: "OpenRouter Free (Auto-Router)",         fn: callOpenRouter },
  cloudflare: { label: "Cloudflare Workers AI",                 fn: callCloudflareAI },
};

export function getProviderAvailability(settings) {
  const configured = {
    gemini: Boolean(CONFIG.ai.geminiKey),
    groq: Boolean(CONFIG.ai.groqKey),
    nvidia: Boolean(CONFIG.ai.nvidiaKey),
    openrouter: Boolean(CONFIG.ai.openrouterKey),
    cloudflare: Boolean(CONFIG.ai.cfAccountId && CONFIG.ai.cfApiToken),
  };
  const order = settings?.providerOrder || ["gemini", "groq", "nvidia", "openrouter", "cloudflare"];
  const enabled = settings?.enabledProviders || { gemini: true, groq: true, nvidia: true, openrouter: true, cloudflare: true };
  return order.map((id) => ({
    id,
    label: ADAPTERS[id]?.label || id,
    configured: configured[id],
    enabled: Boolean(enabled[id]),
    ready: configured[id] && Boolean(enabled[id]),
  }));
}

// Call preferred provider first, then seamlessly fail over through remaining enabled providers
async function callWithFallback(state, preferredOrder, systemPrompt, userPrompt, opts = {}) {
  const avail = getProviderAvailability(state.settings).filter((p) => p.ready).map((p) => p.id);
  const queue = [...new Set([...preferredOrder.filter((id) => avail.includes(id)), ...avail])];
  if (!queue.length) {
    throw new Error("Chưa cấu hình API Key nào (cần ít nhất 1 trong: GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, hoặc CF_API_TOKEN).");
  }
  const errors = [];
  for (const id of queue) {
    try {
      const text = await ADAPTERS[id].fn(systemPrompt, userPrompt, opts);
      recordApiCall(state, id, true);
      return { provider: id, label: ADAPTERS[id].label, text };
    } catch (err) {
      recordApiCall(state, id, false, err.message);
      errors.push(`${id}: ${err.message}`);
    }
  }
  throw new Error(`Tất cả AI provider đều lỗi: ${errors.join(" | ")}`);
}

// ===== MAIN ENTRYPOINT: 3 PARALLEL WRITERS + 1 CHIEF EDITOR =====
export async function runAICouncil({ state, menu, date, topic, pillar, editInstruction = "", previousCaption = "" }) {
  const recentTopics = (state.posts || [])
    .slice(-30)
    .map((p) => `- ${p.date}: ${p.topic}`)
    .join("\n") || "(Chưa có bài cũ)";

  const brandBlock = `
THÔNG TIN CHÍNH THỨC CỦA QUÁN (BẮT BUỘC CHÍNH XÁC 100%, KHÔNG ĐƯỢC BỊA GIÁ):
- Tên quán: ${CHAM_BRAND.name}
- Địa chỉ: ${CHAM_BRAND.address}
- Hotline / Zalo: ${CHAM_BRAND.hotline} (${CHAM_BRAND.zaloUrl}) · Website: ${CHAM_BRAND.website}
- Giờ mở cửa: ${CHAM_BRAND.hours}
- Tagline: "${CHAM_BRAND.tagline}" / "${CHAM_BRAND.taglineExt}"
- Key Cà phê: ${CHAM_BRAND.coffeeKey} (TUYỆT ĐỐI KHÔNG dùng từ "Cầu Đất")
- Key Matcha (BẮT BUỘC nhấn khi nói về Matcha): ${CHAM_BRAND.matchaKey}
- Bảng giá 16 món chính thức (Size S 360ml / M 500ml / L 700ml; Topping +5K, Phô mai tươi +7K):
${formatMenuForPrompt(menu)}

GUIDELINE GIỌNG VĂN:
${state.settings.guideline}

BÀI MẪU THAM KHẢO GIỌNG VĂN:
${(state.settings.samplePosts || []).map((s, i) => `Mẫu ${i + 1}:\n${s}`).join("\n\n")}

30 BÀI GẦN NHẤT (TRÁNH LẶP LẠI Ý):
${recentTopics}
`.trim();

  // Mode: Quick Edit by Chief Editor directly
  if (editInstruction && previousCaption) {
    const sys = `Bạn là Tổng Biên Tập của ${CHAM_BRAND.name}. Sửa lại bài đăng Facebook theo đúng yêu cầu của người duyệt, giữ trọn brand rules và trả về JSON thuần: {"title":"...","caption":"...","hashtags":["#ChamCoffeeAndTea",...],"cta":"...","imagePrompt":"...","angle":"Chỉnh sửa theo yêu cầu"}`;
    const usr = `${brandBlock}\n\nBÀI CŨ:\n${previousCaption}\n\nYÊU CẦU SỬA CỦA NGƯỜI DUYỆT:\n${editInstruction}\n\nTrả về JSON hợp lệ duy nhất.`;
    const res = await callWithFallback(state, ["gemini", "groq", "openrouter", "cloudflare"], sys, usr, { thinking: true });
    const parsed = safeParseFinal(res.text, topic);
    parsed.editorProvider = res.label;
    parsed.guardrails = checkGuardrails(parsed.caption);
    return { writers: [], final: parsed };
  }

  // Step 1: 3 Parallel Writers (distinct angles & preferred providers)
  const writerSpecs = [
    {
      role: "Writer 1 · Cảm xúc & Storytelling",
      preferred: ["gemini", "openrouter", "groq", "cloudflare"],
      anglePrompt: "Viết theo góc độ CẢM XÚC ĐỜI SỐNG & STORYTELLING nhẹ nhàng, tinh tế, đúng nhịp 'Sống là Chạm'. Mở bài bằng 1 khoảnh khắc thật ở Sài Gòn / TP.HCM.",
    },
    {
      role: "Writer 2 · Hook Dừng Lướt & CTA Sắc",
      preferred: ["groq", "gemini", "openrouter", "cloudflare"],
      anglePrompt: "Viết theo góc độ HOOK MẠNH 2 DÒNG ĐẦU khiến người đọc dừng lướt Facebook ngay lập tức, đoạn ngắn gọn, nhịp nhanh, CTA rủ ghé quán hoặc nhắn Zalo tự nhiên.",
    },
    {
      role: "Writer 3 · Chuyên Sâu Nguyên Liệu & Gu Thưởng Thức",
      preferred: ["nvidia", "openrouter", "cloudflare", "groq", "gemini"],
      anglePrompt: "Viết theo góc độ CHUYÊN SÂU CHẤT LƯỢNG NGUYÊN LIỆU (cà phê Đắk Lắk rang mộc, 100% Matcha Shizuoka nguyên chất không pha trộn, trà trái cây tươi), giọng gần gũi như barista chia sẻ thật.",
    },
  ];

  const writerResults = await Promise.all(
    writerSpecs.map(async (w) => {
      const sys = `Bạn là copywriter cho Fanpage ${CHAM_BRAND.name}. ${w.anglePrompt} Tuyệt đối không dùng văn sáo rỗng kiểu AI ('không chỉ X mà còn Y', 'đừng bỏ lỡ'). Chỉ trả về nội dung bài viết tiếng Việt (120–200 chữ), không giải thích thêm.`;
      const usr = `${brandBlock}\n\nNGÀY ĐĂNG: ${date}\nNHÓM NỘI DUNG: ${pillar}\nCHỦ ĐỀ HÔM NAY: ${topic}\n\nHãy viết 1 bản nháp bài đăng Facebook thật hay.`;
      try {
        const out = await callWithFallback(state, w.preferred, sys, usr);
        return { role: w.role, provider: out.label, draft: out.text, ok: true };
      } catch (err) {
        return { role: w.role, provider: "Lỗi", draft: "", ok: false, error: err.message };
      }
    })
  );

  const validWriters = writerResults.filter((w) => w.ok && w.draft);
  if (!validWriters.length) {
    throw new Error(writerResults.map((w) => `${w.role}: ${w.error}`).join(" | "));
  }

  // Step 2: Chief Editor synthesizes the single best Final Post + 4:5 Image Prompt
  const draftsBlock = validWriters
    .map((w, i) => `=== BẢN NHÁP ${i + 1} (${w.role} — ${w.provider}) ===\n${w.draft}`)
    .join("\n\n");

  const editorSys = `Bạn là AI ĐẦU NÃO (Tổng Biên Tập) của ${CHAM_BRAND.name}.
Nhiệm vụ của bạn:
1. Đọc kỹ các bản nháp từ Hội đồng Writers.
2. Chấm điểm ngầm theo 6 tiêu chí: Hook 2 dòng đầu dừng lướt · Giọng người thật (XÓA SẠCH 'không chỉ X mà còn Y', 'đừng bỏ lỡ', 'hãy đến và trải nghiệm') · Đúng 100% bảng giá sống từ D1 · Đúng key '100% Matcha Shizuoka nguyên chất — Không pha trộn' & cà phê Đắk Lắk (CẤM 'Cầu Đất', CẤM 'Coffee Kem Muối') · CTA tự nhiên · Độ dài gọn 130–210 chữ.
3. Tổng hợp và nâng cấp thành 1 BẢN FINAL DUY NHẤT xuất sắc nhất (lấy hook hay nhất + thân bài mượt nhất + kết tự nhiên nhất).
4. Viết kèm 1 'imagePrompt' tiếng Anh chi tiết tỉ lệ 4:5 để người duyệt dán vào công cụ tạo ảnh (bắt buộc: 5 màu thương hiệu Chạm Ocean Blue #0B4F8A & Matcha Mist #DCE6C9, ly nhựa trong NẮP BẰNG flat lid — NO dome lid, logo CHẠM tối giản, ánh sáng studio tự nhiên).
5. Trả về DUY NHẤT 1 JSON hợp lệ theo mẫu (kèm bản biến thể ngắn gọn cho Instagram, Threads và TikTok Ảnh):
{
  "title": "Tiêu đề ngắn gọn (5–10 từ)",
  "caption": "Toàn bộ nội dung bài đăng Facebook Fanpage đã hoàn chỉnh (chưa gồm hashtag)",
  "igCaption": "Bản Instagram gọn đẹp giàu cảm xúc (60–110 chữ) kèm 6 hashtag",
  "threadsCaption": "Bản Threads siêu ngắn 2–4 dòng kiểu trò chuyện tự nhiên (tối đa 420 ký tự)",
  "tiktokCaption": "Bản TikTok Ảnh ngắn gọn bắt mắt + 4 hashtag trend",
  "hashtags": ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
  "cta": "1 dòng CTA ngắn",
  "imagePrompt": "Detailed 4:5 photo/design prompt in English...",
  "angle": "Tóm tắt ngắn góc tiếp cận đã chọn & lý do chọn từ 3 bản nháp"
}`;

  const editorUsr = `${brandBlock}\n\nNGÀY ĐĂNG: ${date}\nNHÓM: ${pillar}\nCHỦ ĐỀ: ${topic}\n\n${draftsBlock}\n\nHãy xuất JSON bản Final ngay.`;
  const editorOut = await callWithFallback(state, ["gemini", "groq", "openrouter", "cloudflare"], editorSys, editorUsr, { thinking: true });
  const finalPost = safeParseFinal(editorOut.text, topic);
  finalPost.editorProvider = editorOut.label;
  finalPost.guardrails = checkGuardrails(finalPost.caption);

  return { writers: writerResults, final: finalPost };
}

function safeParseFinal(rawText, fallbackTopic) {
  try {
    const obj = JSON.parse(stripJsonFences(rawText));
    return {
      title: String(obj.title || fallbackTopic).trim(),
      caption: String(obj.caption || rawText).trim(),
      igCaption: String(obj.igCaption || obj.caption || rawText).trim(),
      threadsCaption: String(obj.threadsCaption || obj.title || rawText).trim().slice(0, 480),
      tiktokCaption: String(obj.tiktokCaption || obj.title || rawText).trim(),
      hashtags: Array.isArray(obj.hashtags) ? obj.hashtags.map(String) : ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: String(obj.cta || "Ghé Chạm tại 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM hoặc nhắn Zalo 0777 447 110.").trim(),
      imagePrompt: String(obj.imagePrompt || "Minimalist 4:5 studio beverage photography for Cham Coffee & Tea, clear iced cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A and Matcha Mist #DCE6C9 accents, soft natural daylight.").trim(),
      angle: String(obj.angle || "Tổng hợp từ Hội đồng AI").trim(),
    };
  } catch (_) {
    return {
      title: fallbackTopic,
      caption: String(rawText || "").trim(),
      hashtags: ["#ChamCoffeeAndTea", "#SongLaCham", "#Quan5"],
      cta: "Ghé Chạm tại 31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM · Zalo 0777 447 110.",
      imagePrompt: "Minimalist 4:5 studio beverage photography for Cham Coffee & Tea, clear iced cup with FLAT LID (no dome lid), Ocean Blue #0B4F8A and Matcha Mist #DCE6C9 accents, soft natural daylight.",
      angle: "Biên tập trực tiếp",
    };
  }
}
