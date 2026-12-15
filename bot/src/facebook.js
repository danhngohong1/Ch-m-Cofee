// Facebook Graph API: Publish Photo directly from Telegram file_id (with 3x retry) & Fetch Insights
import { CONFIG } from "./config.js";

const FB_GRAPH = "https://graph.facebook.com/v21.0";

export async function downloadTelegramPhoto(fileId) {
  if (!CONFIG.telegram.botToken) throw new Error("Missing TELEGRAM_BOT_TOKEN");
  const metaRes = await fetch(`https://api.telegram.org/bot${CONFIG.telegram.botToken}/getFile?file_id=${encodeURIComponent(fileId)}`);
  const meta = await metaRes.json();
  if (!meta.ok || !meta.result?.file_path) {
    throw new Error(`Telegram getFile failed: ${meta.description || "unknown"}`);
  }
  const fileUrl = `https://api.telegram.org/file/bot${CONFIG.telegram.botToken}/${meta.result.file_path}`;
  const binRes = await fetch(fileUrl);
  if (!binRes.ok) throw new Error(`Telegram file download failed: ${binRes.status}`);
  const buf = await binRes.arrayBuffer();
  const contentType = binRes.headers.get("content-type") || "image/jpeg";
  return { buf, contentType, fileName: meta.result.file_path.split("/").pop() || "cham-post.jpg" };
}

export async function publishPhotoToFanpage({ caption, imageFileId, imageUrl }) {
  if (!CONFIG.facebook.pageId || !CONFIG.facebook.pageAccessToken) {
    throw new Error("Chưa cấu hình FB_PAGE_ID hoặc FB_PAGE_ACCESS_TOKEN.");
  }

  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      let res;
      if (imageFileId) {
        const { buf, contentType, fileName } = await downloadTelegramPhoto(imageFileId);
        const form = new FormData();
        form.append("source", new Blob([buf], { type: contentType }), fileName);
        form.append("caption", caption);
        form.append("access_token", CONFIG.facebook.pageAccessToken);
        res = await fetch(`${FB_GRAPH}/${CONFIG.facebook.pageId}/photos`, { method: "POST", body: form });
      } else if (imageUrl) {
        const body = new URLSearchParams({
          url: imageUrl,
          caption,
          access_token: CONFIG.facebook.pageAccessToken,
        });
        res = await fetch(`${FB_GRAPH}/${CONFIG.facebook.pageId}/photos`, { method: "POST", body });
      } else {
        throw new Error("Bài chưa có ảnh đính kèm — tuyệt đối không tự đăng.");
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) {
        throw new Error(`FB Graph ${res.status}: ${json.error?.message || res.statusText}`);
      }
      const postId = json.post_id || json.id;
      return {
        fbPostId: postId,
        fbPermalink: `https://www.facebook.com/${postId}`,
      };
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw lastErr;
}

export async function fetchPageStats() {
  if (!CONFIG.facebook.pageId || !CONFIG.facebook.pageAccessToken) return null;
  try {
    const url = `${FB_GRAPH}/${CONFIG.facebook.pageId}?fields=name,followers_count,fan_count&access_token=${encodeURIComponent(CONFIG.facebook.pageAccessToken)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!res.ok || json.error) return null;
    return {
      name: json.name,
      followers: Number(json.followers_count || json.fan_count || 0),
    };
  } catch (_) {
    return null;
  }
}

export async function fetchPostMetrics(fbPostId) {
  if (!fbPostId || !CONFIG.facebook.pageAccessToken) return null;
  try {
    const url = `${FB_GRAPH}/${encodeURIComponent(fbPostId)}?fields=reactions.summary(true),comments.summary(true),shares&access_token=${encodeURIComponent(CONFIG.facebook.pageAccessToken)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!res.ok || json.error) return null;
    return {
      reactions: Number(json.reactions?.summary?.total_count || 0),
      comments: Number(json.comments?.summary?.total_count || 0),
      shares: Number(json.shares?.count || 0),
      fetchedAt: new Date().toISOString(),
    };
  } catch (_) {
    return null;
  }
}
