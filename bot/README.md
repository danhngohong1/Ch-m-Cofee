# Chạm Fanpage Bot V2 (`https://bot.cham.info.vn`)

Hệ thống tự động lên chủ đề, chạy **Hội đồng 3 AI Writers + 1 AI Đầu Não biên tập** (dự phòng 4 hãng API Free sạch luật), duyệt bài & nhận ảnh qua **Telegram Bot**, quản trị lịch tuần qua **Dashboard `bot.cham.info.vn`**, tự đọc bảng giá live 16 món từ **Cloudflare D1**, và tự động đăng Fanpage qua **Facebook Graph API** với chi phí **`0 ₫/tháng`** trên **Google Cloud Run Free**.

---

## 1. Chạy thử ngay trên máy tính (30 giây)

```powershell
cd d:\CHẠM\bot
Copy-Item .env.example .env
# Mở .env điền ít nhất 1 API key (ví dụ GEMINI_API_KEY)
npm start
```
Mở trình duyệt: `http://localhost:8080` (đăng nhập mặc định dev: `nhung` / `cham2026` — nhớ đổi mật khẩu trong `.env` trước khi deploy!).

---

## 2. Deploy `0 ₫/tháng` lên Google Cloud Run Free

### Bước 1: Build & Deploy lên Cloud Run (chọn region Free: `us-central1` hoặc `asia-southeast1`)
> *Lưu ý: GCloud Always Free Cloud Run hỗ trợ 2 triệu request/tháng; nên bật Billing Alert `\$1` trong Google Cloud Console.*

```powershell
cd d:\CHẠM\bot
gcloud run deploy cham-fanpage-bot `
  --source . `
  --region asia-southeast1 `
  --allow-unauthenticated `
  --max-instances=1 `
  --memory=512Mi `
  --set-env-vars="APP_BASE_URL=https://bot.cham.info.vn,GEMINI_MODEL=gemini-4-hydrogen"
```

### Bước 2: Gắn Biến Môi Trường Bí Mật (API Keys & Tokens)
Trong **Google Cloud Console → Cloud Run → `cham-fanpage-bot` → Edit & Deploy New Revision → Variables & Secrets**, dán các biến từ `.env.example`:
- `ADMIN_NHUNG_PASSWORD`, `ADMIN_DUC_PASSWORD`, `SESSION_SECRET`, `CRON_SECRET`
- `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`
- `CF_ACCOUNT_ID`, `CF_API_TOKEN`, `CF_D1_DATABASE_ID` *(để lưu dữ liệu bền vững trên D1 `cham-budget-db` và tự đọc bảng giá 16 món live!)*
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ALLOWED_IDS`, `TELEGRAM_WEBHOOK_SECRET`
- `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`

### Bước 3: Gắn Tên Miền `bot.cham.info.vn`
1. Trong **Cloud Run → Custom Domains → Add Mapping** → nhập `bot.cham.info.vn`.
2. Trên **Cloudflare DNS** của `cham.info.vn` → thêm bản ghi `CNAME` `bot` trỏ về `ghs.googlehosted.com` (Proxy: **DNS only** để Google tự cấp chứng chỉ SSL).

### Bước 4: Đăng ký Telegram Webhook (1 lệnh)
```powershell
$botToken = "YOUR_TELEGRAM_BOT_TOKEN"
$secret   = "YOUR_TELEGRAM_WEBHOOK_SECRET"
Invoke-RestMethod -Method Post -Uri "https://api.telegram.org/bot$botToken/setWebhook" -Body @{
  url = "https://bot.cham.info.vn/webhook/telegram"
  secret_token = $secret
}
```

### Bước 5: Tạo 3 Lịch Tự Động trên Google Cloud Scheduler (Miễn phí 3 job/tháng)
1. **Tạo nháp sáng (`07:30` mỗi ngày, múi giờ `Asia/Ho_Chi_Minh`):**
   - `POST https://bot.cham.info.vn/cron/daily-draft` · Header `x-cron-secret: <CRON_SECRET>`
2. **Báo cáo tương tác sáng (`08:00` mỗi ngày):**
   - `POST https://bot.cham.info.vn/cron/morning-report` · Header `x-cron-secret: <CRON_SECRET>`
3. **Tự động đăng bài tới giờ (mỗi 30 phút từ 08:00–21:00):**
   - `POST https://bot.cham.info.vn/cron/publish-due` · Header `x-cron-secret: <CRON_SECRET>`
