# Chạm Fanpage Bot V2 (`https://bot.cham.info.vn`)

Hệ thống tự động lên chủ đề, chạy **Hội đồng 3 AI Writers + 1 AI Đầu Não biên tập** (dự phòng **5 hãng AI Free sạch luật**: Google AI Studio, Groq, NVIDIA NIM, OpenRouter, Cloudflare Workers AI), duyệt bài & nhận ảnh qua **Telegram Bot**, quản trị lịch tuần + kênh đăng qua **Dashboard `https://bot.cham.info.vn`**, tự đọc bảng giá live 16 món từ **Cloudflare D1 (`cham-budget-db`)**, và tự động đăng đa nền tảng (**Facebook Fanpage, Instagram Business, Threads, TikTok ảnh nháp**) với chi phí **`0 ₫/tháng`** ngay trên **Cloudflare Workers**.

---

## 1. Kiến trúc Live trên Cloudflare Workers

- **Worker Name:** `cham-fanpage-bot` (file cấu hình [`wrangler.jsonc`](wrangler.jsonc))
- **Custom Domain:** `https://bot.cham.info.vn`
- **Bindings gốc (không cần Cloudflare API Token):**
  - `DB` → Cloudflare D1 `cham-budget-db` (`cb408e0f-0c8c-4502-a91b-edbc9d0e47ab`, bảng `social_bot_state` + đọc live bảng `costing_state`)
  - `AI` → Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`)
- **3 Cron Triggers tích hợp sẵn (UTC → Giờ VN UTC+7):**
  - `30 0 * * *` → **07:30 sáng VN:** Tự soạn bài nháp trong ngày (nếu ngày đó chưa có bài) và gửi Telegram duyệt.
  - `0 1 * * *` → **08:00 sáng VN:** Gửi báo cáo trạng thái hàng chờ / lịch tuần lên Telegram.
  - `*/30 1-14 * * *` → **Mỗi 30 phút (08:00–21:30 VN):** Tự động đăng bài đã duyệt và tới giờ lên Facebook / Instagram / Threads / TikTok.

---

## 2. Bật Tự Động Đồng Bộ qua GitHub (Cloudflare Workers Builds — 1 lần duy nhất)

File [`wrangler.jsonc`](wrangler.jsonc) và mã nguồn [`src/worker.js`](src/worker.js) đã được chuẩn bị sẵn trên nhánh `main` của kho **`danhngohong1/Ch-m-Cofee`**. Để mỗi lần `git push origin main` Cloudflare tự build & deploy Worker mới trong ~20 giây:

1. Mở **Cloudflare Dashboard** → **Workers & Pages** → chọn **`cham-fanpage-bot`**.
2. Vào tab **Settings** → mục **Build** → bấm **Connect** (chọn **GitHub**).
3. Chọn đúng thông số sau rồi bấm **Save & Deploy**:
   - **Repository:** `danhngohong1/Ch-m-Cofee`
   - **Production branch:** `main`
   - **Root directory:** `bot`
   - **Build command:** *(để trống)*
   - **Deploy command:** `npx wrangler deploy`

> **Lưu ý:** Toàn bộ Secrets (`GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, `OPENROUTER_API_KEY`, `TELEGRAM_BOT_TOKEN`, `ADMIN_NHUNG_PASSWORD`, `ADMIN_DUC_PASSWORD`...) đã được mã hóa trên Cloudflare Worker — **không lưu trong Git** và **không bị mất** khi Cloudflare tự deploy bản mới từ GitHub.

---

## 3. Cấu hình Kênh Đăng & Đổi Mật Khẩu Dashboard

- **Đăng nhập Dashboard:** `https://bot.cham.info.vn`
  - Tài khoản: `nhung` hoặc `duc` (mật khẩu khởi tạo `cham2026` — nên đổi trong **Cloudflare Dashboard → `cham-fanpage-bot` → Settings → Variables and Secrets** tại `ADMIN_NHUNG_PASSWORD` / `ADMIN_DUC_PASSWORD`).
- **Kết nối Facebook / Instagram / Threads / TikTok:**
  - Vào trực tiếp mục **Kênh Đăng Đa Nền Tảng** trên Dashboard `https://bot.cham.info.vn` để dán Page ID / User ID / Access Token và bật/tắt từng kênh. Dữ liệu được lưu bền vững vào bảng `social_bot_state` trong Cloudflare D1.

---

## 4. Lệnh Telegram Bot nhanh

- `/start` hoặc `/help` — Xem hướng dẫn & danh sách lệnh
- `/len_tuan` — Lên hàng loạt bài cho cả tuần (7 ngày) để duyệt & ghép ảnh trước
- `/tao_bai YYYY-MM-DD` — Tạo bài nháp cho một ngày cụ thể bằng Hội đồng 3 AI Writers + 1 AI Đầu Não
- `/bai_nong <ý tưởng>` — Viết ngay 1 bài bắt trend / thông báo nóng
- `/lich` — Xem nhanh hàng chờ các bài sắp đăng
- **Gửi ảnh kèm Reply vào tin nhắn bài viết** — Tự gắn ảnh (`telegram_file_id`) vào bài để sẵn sàng đăng tự động

---

## 5. Đăng ký lại Telegram Webhook (khi cần)

```powershell
$t = "YOUR_TELEGRAM_BOT_TOKEN"
$s = "YOUR_TELEGRAM_WEBHOOK_SECRET"
curl.exe -sS -X POST "https://api.telegram.org/bot$t/setWebhook" `
  -d "url=https://bot.cham.info.vn/webhook/telegram" `
  -d "secret_token=$s"
```
