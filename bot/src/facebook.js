// Multi-Platform Publisher: Facebook Fanpage + Instagram Business + Threads + TikTok Photo Draft
// Credentials can be configured live on https://bot.cham.info.vn Dashboard (saved in D1) OR via .env
import { CONFIG } from "./config.js";

const FB_GRAPH = "https://graph.facebook.com/v21.0";
const THREADS_GRAPH = "https://graph.threads.net/v1.0";

export async function getTelegramFileInfo(fileId) {
  if (!CONFIG.telegram.botToken) throw new Error("Missing TELEGRAM_BOT_TOKEN");
  const metaRes = await fetch(`https://api.telegram.org/bot${CONFIG.telegram.botToken}/getFile?file_id=${encodeURIComponent(fileId)}`);
  const meta = await metaRes.json();
  if (!meta.ok || !meta.result?.file_path) {
    throw new Error(`Telegram getFile failed: ${meta.description || "unknown"}`);
  }
  const fileUrl = `https://api.telegram.org/file/bot${CONFIG.telegram.botToken}/${meta.result.file_path}`;
  return { fileUrl, fileName: meta.result.file_path.split("/").pop() || "cham-post.jpg" };
}

export async function downloadTelegramPhoto(fileId) {
  const { fileUrl, fileName } = await getTelegramFileInfo(fileId);
  const binRes = await fetch(fileUrl);
  if (!binRes.ok) throw new Error(`Telegram file download failed: ${binRes.status}`);
  const buf = await binRes.arrayBuffer();
  const contentType = binRes.headers.get("content-type") || "image/jpeg";
  return { buf, contentType, fileName, fileUrl };
}

function resolveCreds(settings) {
  const ch = settings?.channels || {};
  return {
    fbEnabled: ch.facebook?.enabled !== false,
    fbPageId: ch.facebook?.pageId || CONFIG.facebook.pageId,
    fbToken: ch.facebook?.pageAccessToken || CONFIG.facebook.pageAccessToken,

    igEnabled: Boolean(ch.instagram?.enabled),
    igUserId: ch.instagram?.userId || CONFIG.instagram.userId,

    thEnabled: Boolean(ch.threads?.enabled),
    thUserId: ch.threads?.userId || CONFIG.threads.userId,
    thToken: ch.threads?.accessToken || CONFIG.threads.accessToken,

    ttEnabled: Boolean(ch.tiktok?.enabled),
    ttToken: ch.tiktok?.accessToken || CONFIG.tiktok.accessToken,
  };
}

export async function publishPhotoToFanpage({ caption, imageFileId, imageUrl, settings }) {
  const { fbPageId, fbToken } = resolveCreds(settings);
  if (!fbPageId || !fbToken) {
    throw new Error("Chưa cấu hình Facebook Page ID / Access Token (nhập trực tiếp trên tab Kênh Đăng của bot.cham.info.vn).");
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
        form.append("access_token", fbToken);
        res = await fetch(`${FB_GRAPH}/${fbPageId}/photos`, { method: "POST", body: form });
      } else if (imageUrl) {
        const body = new URLSearchParams({ url: imageUrl, caption, access_token: fbToken });
        res = await fetch(`${FB_GRAPH}/${fbPageId}/photos`, { method: "POST", body });
      } else {
        throw new Error("Bài chưa có ảnh đính kèm — tuyệt đối không tự đăng.");
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) {
        throw new Error(`FB Graph ${res.status}: ${json.error?.message || res.statusText}`);
      }
      const postId = json.post_id || json.id;
      return { fbPostId: postId, fbPermalink: `https://www.facebook.com/${postId}` };
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw lastErr;
}

async function publishToInstagram({ caption, publicImageUrl, igUserId, fbToken }) {
  if (!igUserId || !fbToken) throw new Error("Thiếu Instagram User ID hoặc Meta Token");
  if (!publicImageUrl) throw new Error("Instagram cần URL ảnh công khai");
  const c1 = await fetch(`${FB_GRAPH}/${igUserId}/media`, {
    method: "POST",
    body: new URLSearchParams({ image_url: publicImageUrl, caption, access_token: fbToken }),
  });
  const j1 = await c1.json().catch(() => ({}));
  if (!c1.ok || !j1.id) throw new Error(`IG create failed: ${j1.error?.message || c1.statusText}`);

  const c2 = await fetch(`${FB_GRAPH}/${igUserId}/media_publish`, {
    method: "POST",
    body: new URLSearchParams({ creation_id: j1.id, access_token: fbToken }),
  });
  const j2 = await c2.json().catch(() => ({}));
  if (!c2.ok || !j2.id) throw new Error(`IG publish failed: ${j2.error?.message || c2.statusText}`);
  return { igPostId: j2.id };
}

async function publishToThreads({ caption, publicImageUrl, thUserId, thToken }) {
  if (!thUserId || !thToken) throw new Error("Thiếu Threads User ID hoặc Access Token");
  const params = {
    media_type: publicImageUrl ? "IMAGE" : "TEXT",
    text: String(caption || "").slice(0, 490),
    access_token: thToken,
  };
  if (publicImageUrl) params.image_url = publicImageUrl;
  const c1 = await fetch(`${THREADS_GRAPH}/${thUserId}/threads`, {
    method: "POST",
    body: new URLSearchParams(params),
  });
  const j1 = await c1.json().catch(() => ({}));
  if (!c1.ok || !j1.id) throw new Error(`Threads create failed: ${j1.error?.message || c1.statusText}`);

  const c2 = await fetch(`${THREADS_GRAPH}/${thUserId}/threads_publish`, {
    method: "POST",
    body: new URLSearchParams({ creation_id: j1.id, access_token: thToken }),
  });
  const j2 = await c2.json().catch(() => ({}));
  if (!c2.ok || !j2.id) throw new Error(`Threads publish failed: ${j2.error?.message || c2.statusText}`);
  return { threadsPostId: j2.id };
}

async function publishPhotoDraftToTikTok({ title, caption, publicImageUrl, ttToken }) {
  if (!ttToken) throw new Error("Thiếu TikTok Access Token");
  if (!publicImageUrl) throw new Error("TikTok Photo Post cần URL ảnh công khai");
  const res = await fetch("https://open.tiktokapis.com/v2/post/publish/content/init/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ttToken}`,
      "Content-Type": "application/json; charset=UTF-8",
    },
    body: JSON.stringify({
      post_info: {
        title: String(title || "Chạm Coffee & Tea").slice(0, 90),
        description: String(caption || "").slice(0, 2200),
      },
      source_info: {
        source: "PULL_FROM_URL",
        photo_cover_index: 0,
        photo_images: [publicImageUrl],
      },
      post_mode: "MEDIA_UPLOAD", // Đẩy vào hộp thư nháp TikTok để chủ quán thêm nhạc trend & bấm đăng
      media_type: "PHOTO",
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json.error && json.error.code && json.error.code !== "ok")) {
    throw new Error(`TikTok Photo failed: ${json.error?.message || res.statusText}`);
  }
  return { tiktokPublishId: json.data?.publish_id || "sent_to_inbox" };
}

// Unified Multi-Platform Publish (Facebook + Instagram + Threads + TikTok Photo Draft)
export async function publishToEnabledChannels({ post, fullFbCaption, settings }) {
  const creds = resolveCreds(settings);
  let publicImageUrl = post.imageUrl || "";
  if (!publicImageUrl && post.imageFileId) {
    try {
      const info = await getTelegramFileInfo(post.imageFileId);
      publicImageUrl = info.fileUrl;
    } catch (_) {}
  }

  const results = { facebook: null, instagram: null, threads: null, tiktok: null, errors: [] };

  if (creds.fbEnabled) {
    try {
      results.facebook = await publishPhotoToFanpage({
        caption: fullFbCaption,
        imageFileId: post.imageFileId,
        imageUrl: post.imageUrl,
        settings,
      });
    } catch (e) {
      results.errors.push(`Facebook: ${e.message}`);
    }
  }

  if (creds.igEnabled && creds.igUserId) {
    try {
      results.instagram = await publishToInstagram({
        caption: post.final?.igCaption || fullFbCaption,
        publicImageUrl,
        igUserId: creds.igUserId,
        fbToken: creds.fbToken,
      });
    } catch (e) {
      results.errors.push(`Instagram: ${e.message}`);
    }
  }

  if (creds.thEnabled && creds.thUserId) {
    try {
      results.threads = await publishToThreads({
        caption: post.final?.threadsCaption || post.final?.title || fullFbCaption,
        publicImageUrl,
        thUserId: creds.thUserId,
        thToken: creds.thToken,
      });
    } catch (e) {
      results.errors.push(`Threads: ${e.message}`);
    }
  }

  if (creds.ttEnabled && creds.ttToken) {
    try {
      results.tiktok = await publishPhotoDraftToTikTok({
        title: post.final?.title,
        caption: post.final?.tiktokCaption || fullFbCaption,
        publicImageUrl,
        ttToken: creds.ttToken,
      });
    } catch (e) {
      results.errors.push(`TikTok: ${e.message}`);
    }
  }

  if (!results.facebook && !results.instagram && !results.threads && !results.tiktok && results.errors.length) {
    throw new Error(results.errors.join(" | "));
  }
  return results;
}

export async function fetchPageStats(settings) {
  const { fbPageId, fbToken } = resolveCreds(settings);
  if (!fbPageId || !fbToken) return null;
  try {
    const url = `${FB_GRAPH}/${fbPageId}?fields=name,followers_count,fan_count&access_token=${encodeURIComponent(fbToken)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!res.ok || json.error) return null;
    return { name: json.name, followers: Number(json.followers_count || json.fan_count || 0) };
  } catch (_) {
    return null;
  }
}

export async function fetchPostMetrics(fbPostId, settings) {
  const { fbToken } = resolveCreds(settings);
  if (!fbPostId || !fbToken) return null;
  try {
    const url = `${FB_GRAPH}/${encodeURIComponent(fbPostId)}?fields=reactions.summary(true),comments.summary(true),shares&access_token=${encodeURIComponent(fbToken)}`;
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
