// Auto-generated from bot/public/index.html for zero-build Cloudflare Workers deployment
export const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Chạm Bot — Quản Trị Đăng Bài Fanpage AI</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ocean: #0B4F8A;
      --ocean-dark: #083B68;
      --matcha: #DCE6C9;
      --matcha-soft: #EEF4E2;
      --ink: #111315;
      --white: #FFFFFF;
      --mist: #F5F7FA;
      --border: #E2E8F0;
      --muted: #5A6776;
      --ok: #15803D;
      --warn: #B45309;
      --danger: #B91C1C;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Be Vietnam Pro', sans-serif;
      background: var(--mist);
      color: var(--ink);
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    .mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
    .hidden { display: none !important; }
    button { font-family: inherit; cursor: pointer; border: none; background: none; }
    input, textarea, select { font-family: inherit; }

    /* AUTH GATE */
    .auth-gate {
      position: fixed; inset: 0; z-index: 100;
      background: linear-gradient(155deg, var(--mist), #E4EEF8);
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .auth-card {
      width: 100%; max-width: 390px; background: var(--white);
      border: 1px solid var(--border); border-radius: 22px; padding: 28px 24px;
      box-shadow: 0 20px 50px rgba(11,79,138,0.12); display: flex; flex-direction: column; gap: 14px;
    }
    .brand-mark { font-weight: 800; font-size: 20px; color: var(--ocean); letter-spacing: 0.04em; display: flex; align-items: center; gap: 8px; }
    .pill-tag { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 99px; background: var(--matcha); color: var(--ocean); }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field label { font-size: 12px; font-weight: 700; color: var(--muted); }
    .field input, .field textarea, .field select {
      width: 100%; border: 1.5px solid var(--border); border-radius: 11px;
      padding: 10px 12px; font-size: 13.5px; background: var(--white); color: var(--ink);
    }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--ocean); }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-height: 40px; padding: 0 16px; border-radius: 11px; font-size: 13px; font-weight: 700;
      transition: all 140ms ease;
    }
    .btn-primary { background: var(--ocean); color: var(--white); }
    .btn-primary:hover { background: var(--ocean-dark); }
    .btn-matcha { background: var(--matcha); color: var(--ocean); }
    .btn-outline { background: var(--white); color: var(--ink); border: 1px solid var(--border); }
    .btn-danger { background: #FEE2E2; color: var(--danger); }
    .btn-sm { min-height: 34px; padding: 0 12px; font-size: 12px; border-radius: 9px; }
    .err-box { background: #FEE2E2; color: var(--danger); padding: 9px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600; }

    /* APP LAYOUT */
    .app { max-width: 1120px; margin: 0 auto; padding-bottom: 48px; }
    .topbar {
      position: sticky; top: 0; z-index: 20; background: rgba(255,255,255,0.92); backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border); padding: 12px 16px;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    }
    .top-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .status-chip {
      font-size: 11.5px; font-weight: 700; padding: 5px 10px; border-radius: 99px;
      background: var(--matcha-soft); color: var(--ocean); border: 1px solid rgba(11,79,138,0.16);
    }
    .tabs {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
      background: var(--white); border: 1px solid var(--border); border-radius: 13px; padding: 4px;
      margin: 14px 16px 0;
    }
    @media (min-width: 900px) {
      .topbar { padding: 14px 28px; }
      .tabs { max-width: 540px; margin: 16px 28px 0; }
      .main { padding: 16px 28px; }
    }
    .tab { height: 38px; border-radius: 9px; font-size: 13px; font-weight: 700; color: var(--muted); }
    .tab.active { background: var(--ocean); color: var(--white); }

    .main { padding: 14px 16px; display: flex; flex-direction: column; gap: 14px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    @media (min-width: 900px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); gap: 14px; } }
    .kpi { background: var(--white); border: 1px solid var(--border); border-radius: 15px; padding: 14px 16px; }
    .kpi.accent { background: var(--ocean); color: var(--white); border-color: var(--ocean); }
    .kpi .k { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.78; font-weight: 700; }
    .kpi .v { font-size: 22px; font-weight: 800; margin-top: 4px; }

    .card { background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .gen-row { display: grid; grid-template-columns: 1fr; gap: 8px; }
    @media (min-width: 900px) { .gen-row { grid-template-columns: 150px 1fr auto auto; align-items: center; } }

    .post-list { display: flex; flex-direction: column; gap: 12px; }
    .post-card {
      background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 16px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .post-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
    .badge { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 99px; }
    .b-draft { background: #FEF3C7; color: #92400E; }
    .b-waiting_image { background: #E0F2FE; color: #075985; }
    .b-scheduled { background: var(--matcha); color: var(--ocean); }
    .b-published { background: #DCFCE7; color: var(--ok); }
    .b-missed, .b-skipped { background: #FEE2E2; color: var(--danger); }

    .prompt-box {
      background: var(--mist); border: 1px dashed rgba(11,79,138,0.28); border-radius: 10px;
      padding: 10px 12px; font-size: 12px; color: #334155; word-break: break-word;
    }
    .writers-grid { display: grid; grid-template-columns: 1fr; gap: 8px; margin-top: 6px; }
    @media (min-width: 900px) { .writers-grid { grid-template-columns: repeat(3, 1fr); } }
    .writer-item { background: var(--mist); border: 1px solid var(--border); border-radius: 10px; padding: 10px; font-size: 12px; white-space: pre-wrap; }
    .writer-item h5 { color: var(--ocean); font-size: 11.5px; margin-bottom: 5px; }

    .prov-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
    @media (min-width: 900px) { .prov-grid { grid-template-columns: repeat(2, 1fr); } }
    .prov-card {
      border: 1px solid var(--border); border-radius: 13px; padding: 12px 14px;
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
    }
    .toast {
      position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 200;
      background: var(--ink); color: var(--white); padding: 10px 18px; border-radius: 99px;
      font-size: 13px; font-weight: 600; opacity: 0; pointer-events: none; transition: opacity 180ms;
    }
    .toast.show { opacity: 1; }
  </style>
</head>
<body>
  <div class="toast" id="toast"></div>

  <!-- LOGIN GATE -->
  <div class="auth-gate" id="loginGate">
    <div class="auth-card">
      <div class="brand-mark">CHẠM <span class="pill-tag mono">BOT V2</span></div>
      <div>
        <h1 style="font-size:18px;font-weight:800;">Đăng nhập Dashboard AI Đăng Bài</h1>
        <p style="font-size:12.5px;color:var(--muted);margin-top:3px;">Dành riêng cho quản trị viên (<strong>nhung</strong>, <strong>duc</strong>).</p>
      </div>
      <div class="err-box hidden" id="loginErr"></div>
      <form id="loginForm" style="display:flex;flex-direction:column;gap:12px;">
        <div class="field"><label>Tài khoản</label><input id="uIn" placeholder="nhung hoặc duc" autocomplete="username" required /></div>
        <div class="field"><label>Mật khẩu</label><input id="pIn" type="password" placeholder="Nhập mật khẩu..." autocomplete="current-password" required /></div>
        <button class="btn btn-primary" type="submit">Đăng nhập Chạm Bot</button>
      </form>
    </div>
  </div>

  <!-- MAIN APP -->
  <div class="app hidden" id="appRoot">
    <header class="topbar">
      <div class="brand-mark">CHẠM <span class="pill-tag mono">FANPAGE AI · V2</span></div>
      <div class="top-right">
        <span class="status-chip mono" id="connChip">Đang kiểm tra...</span>
        <a href="https://manage.cham.info.vn" target="_blank" class="btn btn-outline btn-sm" style="text-decoration:none;">Manage ↗</a>
        <button class="btn btn-outline btn-sm" onclick="loadDashboard()">Làm mới</button>
        <button class="btn btn-danger btn-sm" onclick="logout()">Đăng xuất</button>
      </div>
    </header>

    <nav class="tabs">
      <button class="tab active" data-tab="posts">Lịch &amp; Hàng Chờ</button>
      <button class="tab" data-tab="settings">Hội Đồng AI &amp; Luật</button>
      <button class="tab" data-tab="topics">Kho Chủ Đề</button>
    </nav>

    <!-- TAB 1: POSTS & WEEKLY BATCH -->
    <main class="main" id="tab-posts">
      <div class="kpi-grid" id="kpiGrid"></div>

      <section class="card">
        <div class="toolbar">
          <div>
            <h2 style="font-size:15px;font-weight:800;color:var(--ocean);">Chạy Hội Đồng 3 AI Writers + 1 AI Đầu Não</h2>
            <p style="font-size:12px;color:var(--muted);">Tự đọc bảng giá 16 món live từ Cloudflare D1 · Có thể tạo lẻ từng ngày hoặc bấm lên sẵn cả tuần.</p>
          </div>
          <button class="btn btn-matcha" id="genWeekBtn" onclick="generateWeek()">🗓️ Lên lịch cả tuần (7 ngày)</button>
        </div>
        <div class="gen-row">
          <input type="date" id="genDate" />
          <input type="text" id="genTopic" placeholder="Nhập chủ đề (hoặc để trống để AI tự bốc từ Kho Chủ Đề)..." />
          <label style="font-size:12px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
            <input type="checkbox" id="genSendTg" checked /> Gửi Telegram
          </label>
          <button class="btn btn-primary" id="genOneBtn" onclick="generateOne()">⚡ Viết bài ngay</button>
        </div>
      </section>

      <div class="post-list" id="postList"></div>
    </main>

    <!-- TAB 2: AI COUNCIL & BRAND SETTINGS -->
    <main class="main hidden" id="tab-settings">
      <section class="card">
        <h2 style="font-size:15px;font-weight:800;color:var(--ocean);">Trạng thái 4 Nhà Cung Cấp AI Free (Multi-Provider Fallback)</h2>
        <p style="font-size:12px;color:var(--muted);">Hãng nào chạm giới hạn hoặc lỗi mạng, hệ thống tự động chuyển sang hãng kế tiếp — không cần tạo nhiều tài khoản cùng 1 hãng.</p>
        <div class="prov-grid" id="provGrid"></div>
      </section>

      <section class="card">
        <h2 style="font-size:15px;font-weight:800;color:var(--ocean);">Cấu Hình Kênh Đăng Đa Nền Tảng (Facebook · Instagram · Threads · TikTok Ảnh)</h2>
        <p style="font-size:12px;color:var(--muted);">Nhập Page ID &amp; Token trực tiếp tại đây (lưu bảo mật trên Cloudflare D1). Bỏ trống ô Token nếu muốn giữ nguyên token cũ đã lưu.</p>
        <div class="prov-grid">
          <div class="card" style="padding:12px;">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:var(--ocean);">
              <span>📘 Facebook Fanpage</span>
              <span><input type="checkbox" id="chFbOn" /> Bật</span>
            </label>
            <div class="field"><label>Facebook Page ID</label><input id="chFbId" placeholder="VD: 123456789012345" /></div>
            <div class="field"><label>Page Access Token (dài hạn)</label><input id="chFbTok" type="password" placeholder="Dán Meta Page Access Token..." /></div>
          </div>
          <div class="card" style="padding:12px;">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:var(--ocean);">
              <span>📸 Instagram Business</span>
              <span><input type="checkbox" id="chIgOn" /> Bật</span>
            </label>
            <div class="field"><label>Instagram Business User ID</label><input id="chIgId" placeholder="Dùng chung Meta Token với Facebook" /></div>
            <p style="font-size:11px;color:var(--muted);">AI Đầu Não tự viết caption riêng gọn đẹp + 6 hashtag cho Instagram.</p>
          </div>
          <div class="card" style="padding:12px;">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:var(--ocean);">
              <span>🧵 Threads</span>
              <span><input type="checkbox" id="chThOn" /> Bật</span>
            </label>
            <div class="field"><label>Threads User ID</label><input id="chThId" placeholder="Threads User ID..." /></div>
            <div class="field"><label>Threads Access Token</label><input id="chThTok" type="password" placeholder="Dán Threads Access Token..." /></div>
          </div>
          <div class="card" style="padding:12px;">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:var(--ocean);">
              <span>🎵 TikTok Ảnh (Đẩy vào Nháp)</span>
              <span><input type="checkbox" id="chTtOn" /> Bật</span>
            </label>
            <div class="field"><label>TikTok Open API Access Token</label><input id="chTtTok" type="password" placeholder="Dán TikTok Access Token..." /></div>
            <p style="font-size:11px;color:var(--muted);">Tự đẩy ảnh + caption vào hộp thư nháp TikTok để bạn thêm nhạc trend &amp; bấm đăng.</p>
          </div>
        </div>
        <div><button class="btn btn-primary" onclick="saveSettings()">💾 Lưu toàn bộ cấu hình kênh &amp; AI</button></div>
      </section>

      <section class="card">
        <h2 style="font-size:15px;font-weight:800;color:var(--ocean);">Khung giờ &amp; Guideline Giọng Văn</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div class="field"><label>Giờ tạo nháp sáng</label><input id="setDraftTime" type="time" /></div>
          <div class="field"><label>Giờ báo cáo Telegram</label><input id="setReportTime" type="time" /></div>
          <div class="field"><label>Giờ đăng mặc định</label><input id="setPubTime" type="time" /></div>
        </div>
        <div class="field">
          <label>Guideline giọng văn &amp; quy tắc cho AI Đầu Não</label>
          <textarea id="setGuideline" rows="6"></textarea>
        </div>
        <div class="field">
          <label>Bài mẫu chuẩn giọng Chạm (mỗi bài cách nhau bằng dòng <code>---</code>)</label>
          <textarea id="setSamples" rows="6"></textarea>
        </div>
        <div><button class="btn btn-primary" onclick="saveSettings()">💾 Lưu cấu hình hệ thống</button></div>
      </section>
    </main>

    <!-- TAB 3: TOPIC BACKLOG -->
    <main class="main hidden" id="tab-topics">
      <section class="card">
        <h2 style="font-size:15px;font-weight:800;color:var(--ocean);">Kho Chủ Đề Dự Phòng (AI tự bốc khi chạy /len_tuan)</h2>
        <div class="gen-row">
          <select id="newPillar">
            <option>Bán hàng &amp; Món nổi bật</option>
            <option>Kiến thức Đắk Lắk &amp; 100% Matcha Uji</option>
            <option>Tương tác &amp; Đời sống Quận 5</option>
            <option>Ưu đãi &amp; Dịp lễ / Thời tiết</option>
          </select>
          <input id="newTopicIn" placeholder="Nhập ý tưởng chủ đề mới..." />
          <span></span>
          <button class="btn btn-primary" onclick="addTopic()">+ Thêm chủ đề</button>
        </div>
        <div id="topicList" style="display:flex;flex-direction:column;gap:8px;margin-top:6px;"></div>
      </section>
    </main>
  </div>

  <script>
    let dashData = null;

    function toast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      setTimeout(() => el.classList.remove("show"), 2600);
    }

    function esc(s) {
      return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    document.querySelectorAll(".tab").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        ["posts", "settings", "topics"].forEach(t => {
          document.getElementById("tab-" + t).classList.toggle("hidden", t !== btn.dataset.tab);
        });
      });
    });

    document.getElementById("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = document.getElementById("loginErr");
      err.classList.add("hidden");
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: document.getElementById("uIn").value, password: document.getElementById("pIn").value }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { err.textContent = d.error || "Đăng nhập thất bại"; err.classList.remove("hidden"); return; }
      document.getElementById("loginGate").classList.add("hidden");
      document.getElementById("appRoot").classList.remove("hidden");
      loadDashboard();
    });

    async function logout() {
      await fetch("/api/auth/logout", { method: "POST" });
      location.reload();
    }

    async function boot() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        document.getElementById("loginGate").classList.add("hidden");
        document.getElementById("appRoot").classList.remove("hidden");
        loadDashboard();
      }
    }

    async function loadDashboard() {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.status === 401) { location.reload(); return; }
      dashData = await res.json();
      document.getElementById("genDate").value = document.getElementById("genDate").value || dashData.today;
      const readyProvs = (dashData.providers || []).filter(p => p.ready).length;
      document.getElementById("connChip").textContent =
        \`\${dashData.d1Connected ? "● D1 Live" : "● Local"} · \${readyProvs}/4 AI · \${dashData.menuCount} món\`;
      renderKPIs();
      renderPosts();
      renderSettings();
      renderTopics();
    }

    function renderKPIs() {
      const posts = dashData.posts || [];
      const sched = posts.filter(p => p.status === "scheduled").length;
      const pending = posts.filter(p => p.status === "draft" || p.status === "waiting_image").length;
      const pub = posts.filter(p => p.status === "published").length;
      const readyAI = (dashData.providers || []).filter(p => p.ready).length;
      document.getElementById("kpiGrid").innerHTML = \`
        <div class="kpi accent"><div class="k">Sẵn sàng tự đăng</div><div class="v mono">\${sched} bài</div></div>
        <div class="kpi"><div class="k">Chờ duyệt / chờ ảnh</div><div class="v mono" style="color:var(--warn);">\${pending} bài</div></div>
        <div class="kpi"><div class="k">Đã đăng Fanpage</div><div class="v mono" style="color:var(--ok);">\${pub} bài</div></div>
        <div class="kpi"><div class="k">Hội đồng AI sẵn sàng</div><div class="v mono" style="color:var(--ocean);">\${readyAI} / 4 hãng</div></div>\`;
    }

    const STATUS_LABEL = {
      draft: "Chờ duyệt", waiting_image: "Chờ ảnh (Reply Telegram)",
      scheduled: "🟢 Sẵn sàng đăng", published: "✅ Đã đăng FB",
      skipped: "Đã bỏ", missed: "Lỡ giờ"
    };

    function renderPosts() {
      const box = document.getElementById("postList");
      const posts = dashData.posts || [];
      if (!posts.length) {
        box.innerHTML = \`<div class="card" style="text-align:center;color:var(--muted);padding:28px;">Chưa có bài viết nào. Bấm <strong>⚡ Viết bài ngay</strong> hoặc <strong>🗓️ Lên lịch cả tuần</strong> để Hội đồng 3 AI làm việc!</div>\`;
        return;
      }
      box.innerHTML = posts.map(p => {
        const writersHtml = (p.writers || []).length ? \`
          <details>
            <summary style="font-size:12px;font-weight:700;color:var(--ocean);cursor:pointer;">👀 Xem hậu trường \${p.writers.length} bản nháp từ Hội đồng AI Writers</summary>
            <div class="writers-grid">
              \${p.writers.map(w => \`<div class="writer-item"><h5>\${esc(w.role)} (\${esc(w.provider)})</h5>\${esc(w.draft || w.error)}</div>\`).join("")}
            </div>
          </details>\` : "";
        const imgTag = p.imageFileId ? "🖼️ Đã gắn ảnh từ Telegram" : (p.imageUrl ? "🖼️ Đã gắn Link ảnh" : "⚠️ Chưa có ảnh (Reply ảnh trên Telegram hoặc dán link)");
        return \`
          <article class="post-card">
            <div class="post-head">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge b-\${esc(p.status)}">\${STATUS_LABEL[p.status] || p.status}</span>
                <strong class="mono" style="font-size:13px;color:var(--ocean);">\${esc(p.date)} · \${esc(p.publishTime)}</strong>
                <span style="font-size:12px;color:var(--muted);">\${esc(p.pillar)}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                \${p.fbPermalink ? \`<a href="\${esc(p.fbPermalink)}" target="_blank" class="btn btn-matcha btn-sm" style="text-decoration:none;">Xem bài FB ↗</a>\` : ""}
                <button class="btn btn-primary btn-sm" onclick="savePost('\${esc(p.id)}')">Lưu sửa</button>
                \${(p.imageFileId || p.imageUrl) && p.status !== "published" ? \`<button class="btn btn-matcha btn-sm" onclick="publishNow('\${esc(p.id)}')">🚀 Đăng ngay</button>\` : ""}
                <button class="btn btn-danger btn-sm" onclick="delPost('\${esc(p.id)}')">Xóa</button>
              </div>
            </div>
            <div style="font-size:13.5px;font-weight:700;">\${esc(p.topic)}</div>
            <div style="font-size:11.5px;color:var(--muted);">Đầu Não: <strong>\${esc(p.final?.editorProvider || "AI")}</strong> · \${esc(p.final?.angle || "")} · \${imgTag}</div>
            <textarea id="cap-\${esc(p.id)}" rows="6" style="width:100%;border:1.5px solid var(--border);border-radius:10px;padding:10px;font-size:13px;">\${esc(p.final?.caption || "")}</textarea>
            <div style="display:grid;grid-template-columns:130px 1fr 160px;gap:8px;">
              <input id="time-\${esc(p.id)}" type="time" value="\${esc(p.publishTime)}" style="border:1.5px solid var(--border);border-radius:9px;padding:7px 9px;font-size:12.5px;" />
              <input id="img-\${esc(p.id)}" placeholder="Link ảnh tùy chọn (nếu không reply qua Telegram)..." value="\${esc(p.imageUrl || "")}" style="border:1.5px solid var(--border);border-radius:9px;padding:7px 9px;font-size:12.5px;" />
              <select id="st-\${esc(p.id)}" style="border:1.5px solid var(--border);border-radius:9px;padding:7px 9px;font-size:12.5px;">
                \${["draft","waiting_image","scheduled","published","skipped"].map(st => \`<option value="\${st}" \${p.status===st?"selected":""}>\${STATUS_LABEL[st]}</option>\`).join("")}
              </select>
            </div>
            <div class="prompt-box">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong>🎨 Prompt ảnh 4:5 (Copy dán tạo ảnh):</strong>
                <button class="btn btn-outline btn-sm" onclick="copyText(document.getElementById('pr-\${esc(p.id)}').textContent)">Copy Prompt</button>
              </div>
              <span id="pr-\${esc(p.id)}" class="mono">\${esc(p.final?.imagePrompt || "")}</span>
            </div>
            \${writersHtml}
          </article>\`;
      }).join("");
    }

    function copyText(t) { navigator.clipboard.writeText(t); toast("Đã copy Prompt ảnh!"); }

    async function generateOne() {
      const btn = document.getElementById("genOneBtn");
      btn.disabled = true; btn.textContent = "Đang chạy 3 AI...";
      try {
        const res = await fetch("/api/posts/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: document.getElementById("genDate").value,
            topic: document.getElementById("genTopic").value,
            sendToTelegram: document.getElementById("genSendTg").checked,
          }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || "Lỗi tạo bài");
        document.getElementById("genTopic").value = "";
        toast("Đã tạo xong bản nháp từ Hội đồng AI!");
        loadDashboard();
      } catch (e) { toast(e.message); }
      finally { btn.disabled = false; btn.textContent = "⚡ Viết bài ngay"; }
    }

    async function generateWeek() {
      const btn = document.getElementById("genWeekBtn");
      btn.disabled = true; btn.textContent = "Đang lên lịch 7 ngày...";
      try {
        const res = await fetch("/api/posts/generate-week", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sendToTelegram: document.getElementById("genSendTg").checked }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || "Lỗi tạo lịch tuần");
        toast(\`Đã tạo xong \${d.count} bài cho tuần này!\`);
        loadDashboard();
      } catch (e) { toast(e.message); }
      finally { btn.disabled = false; btn.textContent = "🗓️ Lên lịch cả tuần (7 ngày)"; }
    }

    async function savePost(id) {
      const res = await fetch(\`/api/posts/\${encodeURIComponent(id)}\`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: document.getElementById("cap-" + id).value,
          publishTime: document.getElementById("time-" + id).value,
          imageUrl: document.getElementById("img-" + id).value,
          status: document.getElementById("st-" + id).value,
        }),
      });
      if (res.ok) { toast("Đã lưu bài viết!"); loadDashboard(); }
    }

    async function publishNow(id) {
      const res = await fetch(\`/api/posts/\${encodeURIComponent(id)}/publish\`, { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (res.ok) { toast("🎉 Đã đăng lên Fanpage!"); loadDashboard(); }
      else toast(d.error || "Lỗi đăng Facebook");
    }

    async function delPost(id) {
      await fetch(\`/api/posts/\${encodeURIComponent(id)}\`, { method: "DELETE" });
      toast("Đã xóa bài"); loadDashboard();
    }

    function renderSettings() {
      const st = dashData.settings;
      document.getElementById("setDraftTime").value = st.draftTime || "07:30";
      document.getElementById("setReportTime").value = st.reportTime || "08:00";
      document.getElementById("setPubTime").value = st.defaultPublishTime || "11:00";
      document.getElementById("setGuideline").value = st.guideline || "";
      document.getElementById("setSamples").value = (st.samplePosts || []).join("\\n---\\n");

      const ch = st.channels || {};
      document.getElementById("chFbOn").checked = ch.facebook?.enabled !== false;
      document.getElementById("chFbId").value = ch.facebook?.pageId || "";
      document.getElementById("chFbTok").value = "";
      document.getElementById("chFbTok").placeholder = ch.facebook?.pageAccessToken ? "● Đã lưu Token (bỏ trống để giữ nguyên)" : "Dán Meta Page Access Token...";
      document.getElementById("chIgOn").checked = Boolean(ch.instagram?.enabled);
      document.getElementById("chIgId").value = ch.instagram?.userId || "";
      document.getElementById("chThOn").checked = Boolean(ch.threads?.enabled);
      document.getElementById("chThId").value = ch.threads?.userId || "";
      document.getElementById("chThTok").value = "";
      document.getElementById("chThTok").placeholder = ch.threads?.accessToken ? "● Đã lưu Token (bỏ trống để giữ nguyên)" : "Dán Threads Access Token...";
      document.getElementById("chTtOn").checked = Boolean(ch.tiktok?.enabled);
      document.getElementById("chTtTok").value = "";
      document.getElementById("chTtTok").placeholder = ch.tiktok?.accessToken ? "● Đã lưu Token (bỏ trống để giữ nguyên)" : "Dán TikTok Access Token...";

      const stats = dashData.apiStatsToday || {};
      document.getElementById("provGrid").innerHTML = (dashData.providers || []).map(p => {
        const s = stats[p.id] || { ok: 0, err: 0 };
        return \`
          <div class="prov-card">
            <div>
              <div style="font-size:13px;font-weight:700;">\${esc(p.label)}</div>
              <div class="mono" style="font-size:11.5px;color:var(--muted);">
                \${p.configured ? "● Đã gắn API Key" : "○ Chưa gắn API Key"} · Hôm nay: \${s.ok} OK / \${s.err} lỗi
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;">
              <input type="checkbox" data-prov="\${p.id}" \${p.enabled ? "checked" : ""} /> Bật
            </label>
          </div>\`;
      }).join("");
    }

    async function saveSettings() {
      const enabledProviders = {};
      document.querySelectorAll("input[data-prov]").forEach(el => { enabledProviders[el.dataset.prov] = el.checked; });
      const samplePosts = document.getElementById("setSamples").value.split(/\\n---\\n/).map(s => s.trim()).filter(Boolean);
      const channels = {
        facebook: {
          enabled: document.getElementById("chFbOn").checked,
          pageId: document.getElementById("chFbId").value.trim(),
          pageAccessToken: document.getElementById("chFbTok").value.trim(),
        },
        instagram: {
          enabled: document.getElementById("chIgOn").checked,
          userId: document.getElementById("chIgId").value.trim(),
        },
        threads: {
          enabled: document.getElementById("chThOn").checked,
          userId: document.getElementById("chThId").value.trim(),
          accessToken: document.getElementById("chThTok").value.trim(),
        },
        tiktok: {
          enabled: document.getElementById("chTtOn").checked,
          accessToken: document.getElementById("chTtTok").value.trim(),
        },
      };
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftTime: document.getElementById("setDraftTime").value,
          reportTime: document.getElementById("setReportTime").value,
          defaultPublishTime: document.getElementById("setPubTime").value,
          guideline: document.getElementById("setGuideline").value,
          samplePosts,
          enabledProviders,
          channels,
        }),
      });
      if (res.ok) { toast("Đã lưu cấu hình!"); loadDashboard(); }
    }

    function renderTopics() {
      const list = dashData.settings.topicBacklog || [];
      document.getElementById("topicList").innerHTML = list.map((t, idx) => \`
        <div class="prov-card">
          <div>
            <div style="font-size:13px;font-weight:700;\${t.used ? "text-decoration:line-through;opacity:0.55;" : ""}">\${esc(t.topic)}</div>
            <div style="font-size:11.5px;color:var(--muted);">\${esc(t.pillar)} \${t.used ? "· Đã dùng" : "· Chưa dùng"}</div>
          </div>
          <button class="btn btn-danger btn-sm" onclick="removeTopic(\${idx})">Xóa</button>
        </div>\`).join("");
    }

    async function addTopic() {
      const topic = document.getElementById("newTopicIn").value.trim();
      if (!topic) return;
      const list = [...(dashData.settings.topicBacklog || []), { topic, pillar: document.getElementById("newPillar").value, used: false }];
      await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topicBacklog: list }) });
      document.getElementById("newTopicIn").value = "";
      toast("Đã thêm chủ đề!"); loadDashboard();
    }

    async function removeTopic(idx) {
      const list = (dashData.settings.topicBacklog || []).filter((_, i) => i !== idx);
      await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topicBacklog: list }) });
      loadDashboard();
    }

    boot();
  </script>
</body>
</html>
`;
