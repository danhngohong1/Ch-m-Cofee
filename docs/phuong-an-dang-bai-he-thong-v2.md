# PHƯƠNG ÁN HỆ THỐNG TỰ ĐỘNG ĐĂNG BÀI FANPAGE — PHIÊN BẢN NÂNG CẤP (V2)

> **Dự án:** Chạm Coffee & Tea (`31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM`)  
> **Ngày lập:** 15/12/2026 · **Nâng cấp từ:** `Phuong an dang bai he thong.docx` (@Nhung)  
> **Mục tiêu V2:** Nâng chất lượng bài viết lên mức **tự nhiên như người thật, đúng nhận diện Chạm 100%** bằng kiến trúc **Hội đồng 3 AI Free + 1 AI Đầu Não biên tập**, đồng thời hạ chi phí vận hành xuống **`0 ₫/tháng`** và chống hết quota sạch luật.

---

## 1. Tóm Tắt Nâng Cấp Từ V1 → V2

| Hạng mục | Bản V1 (File gốc) | Bản V2 (Nâng cấp đề xuất) | Lợi ích thực tế |
|---|---|---|---|
| **Chất lượng bài viết** | 1 model Gemini viết thẳng 1 bản | **Hội đồng 3 AI Writers song song + 1 AI Đầu Não biên tập** | Hook sắc hơn, loại sạch giọng văn sáo rỗng kiểu AI, kết hợp ưu điểm từng model |
| **Độ bền API & Hạn mức** | Phụ thuộc 1 nhà cung cấp (Gemini Free) | **Multi-Provider Fallback 4 hãng độc lập** *(Google AI Studio · Groq · OpenRouter Free · Cloudflare Workers AI)* | Không cần tạo nhiều tài khoản lách luật; 1 hãng lỗi/hết lượt tự chuyển hãng khác |
| **Chi phí máy chủ** | VPS `60–150 nghìn ₫/tháng` + tự cài Caddy HTTPS | **Google Cloud Run Free + Cloud Scheduler Free** (`bot.cham.info.vn`) | **`0 ₫/tháng`**, tự có chứng chỉ HTTPS, không phải bảo trì VPS |
| **Chống sai giá & menu** | Nhập tay bảng giá sản phẩm vào Google Sheet | **Đọc trực tiếp Menu 16 món × 3 size S/M/L (`15K–49K`) từ Cloudflare D1** (`manage.cham.info.vn`) | Sửa giá trên web quản trị là AI cập nhật ngay, **không bao giờ viết sai giá** |
| **Phạm vi & Luồng duyệt** | 1 Fanpage · 1 bài/ngày · Duyệt & gửi ảnh qua Telegram | **Song song Làm trước cả tuần (`/len_tuan`) + Duyệt hằng ngày + Dashboard `bot.cham.info.vn`** | Chủ Nhật làm sẵn 5–7 ngày, ngày thường rảnh tay; cần tin nóng gõ `/bai_nong` |
| **Lưu trữ ảnh** | Lưu trên ổ cứng VPS | **Telegram `file_id` (`0 KB` server) + sao lưu Google Drive** | `0 ₫/tháng`, không đầy ổ cứng, dễ tái sử dụng cho Instagram/TikTok |

---

## 2. Kiến Trúc "Hội Đồng 3 AI Writers + 1 AI Đầu Não Tuyển Chọn"

Thay vì giao toàn bộ việc nghĩ ý tưởng, viết hook và biên tập cho 1 model duy nhất, mỗi bài viết được tạo qua **quy trình 3 lớp tự động** (~12–18 giây/lần):

```text
[Google Sheet Lịch] + [Cloudflare D1: 16 món & Giá live] + [Brand Guideline Chạm]
                                       │
          ┌────────────────────────────┼────────────────────────────┐
          ▼                            ▼                            ▼
  [WRITER 1 — Cảm xúc]       [WRITER 2 — Hook & CTA]     [WRITER 3 — Sản phẩm]
  Gemini 4 Hydrogen          Groq (Llama 3.3 70B)        OpenRouter :free /
  (Google AI Studio Free)    (Free Tier)                 Cloudflare Workers AI
  • Storytelling nhẹ nhàng   • 2 dòng đầu dừng lướt      • Sâu về Đắk Lắk &
  • Nhịp điệu "Sống là Chạm" • Cấu trúc ngắn, bắt trend    100% Matcha Shizuoka
          │                            │                            │
          └────────────────────────────┼────────────────────────────┘
                                       ▼
                 [AI ĐẦU NÃO — TỔNG BIÊN TẬP (CHIEF EDITOR)]
                 Gemini 4 Hydrogen (Bật Thinking Mode)
                 • Chấm điểm 3 bản nháp theo 6 tiêu chí Copywriting
                 • Lọc sạch lỗi văn AI & từ cấm ("Cầu Đất", câu sáo rỗng)
                 • Khớp 100% giá live từ D1 + địa chỉ + Hotline/Zalo
                 • Ghép 1 bản Final xuất sắc nhất + Prompt ảnh 4:5 chuẩn Chạm
                                       │
                                       ▼
                     [GỬI BẢN NHÁP QUA BOT TELEGRAM]
                     [Duyệt] · [Viết lại] · [Sửa] · [Bỏ]
```

### Bộ 6 Tiêu Chí Bắt Buộc Của AI Đầu Não (Brand Guard + Copywriting Rules)
1. **Hook 2 dòng đầu:** Phải chạm đúng bối cảnh thực tế (trưa nóng TP.HCM, chiều buồn ngủ văn phòng, thèm matcha thật không bị bột/chát...) — tuyệt đối không mở bài chung chung.
2. **Không dính "mùi văn AI":** Tự động loại bỏ các cấu trúc sáo rỗng (*"không chỉ là X mà còn là Y"*, *"đừng bỏ lỡ"*, *"hãy đến và trải nghiệm ngay hôm nay"*, liệt kê 3 vế giả tạo, nhồi quá 3–4 emoji).
3. **Đúng 100% sự thật sản phẩm Chạm:**
   - Giá bán chỉ lấy từ D1 (`15K–49K`, đủ 3 size `S 360ml / M 500ml / L 700ml`, bỏ hoàn toàn *Coffee Kem Muối*).
   - Cà phê chỉ ghi **Đắk Lắk** (Tây Nguyên) — **cấm tuyệt đối từ "Cầu Đất"**.
   - Key truyền thông Matcha bắt buộc: **`100% Matcha Shizuoka nguyên chất — Không pha trộn matcha khác`**.
   - Thông tin cố định: `31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM` · Hotline/Zalo `0777 447 110` · `07:00 – 22:00` · `cham.info.vn`.
4. **Prompt ảnh 4:5 chuẩn nhận diện:** Tự động đính kèm 5 mã màu chuẩn (`#0B4F8A`, `#DCE6C9`, `#111315`, `#FFFFFF`, `#F5F7FA`), ly nhựa **nắp bằng (flat lid)**, phong cách tối giản tinh tế để người duyệt copy tạo ảnh đẹp ngay lần đầu.
5. **Chống trùng lặp 30 ngày:** Đối chiếu lịch sử 30 bài gần nhất trong Database để không lặp lại chủ đề, góc tiếp cận hay món vừa đăng hôm trước.
6. **Lưu sẵn phương án #2:** Nếu người duyệt bấm **Viết lại**, Đầu Não chuyển ngay sang góc tiếp cận khác (Cảm xúc / Kiến thức nguyên liệu / Hài hước gần gũi) thay vì viết na ná bản cũ.

---

## 3. Chiến Lược Quota & Dự Phòng Đa Nhà Cung Cấp (Sạch Luật — Không Lách Tài Khoản)

- **Tại sao KHÔNG tạo nhiều tài khoản cùng 1 hãng (ví dụ nhiều tài khoản Google):** Vi phạm Điều khoản Dịch vụ (ToS), dễ bị khóa đồng loạt cả cụm API key và không cần thiết.
- **Tính toán thực tế cho 1 bài/ngày:**
  - `3 Writers` + `1 Đầu Não` + `2–3 lần Sửa/Viết lại` + `1 tóm tắt báo cáo sáng` = **~8–12 request/ngày**.
  - Mức này chỉ chiếm **< 1%** hạn mức miễn phí hằng ngày của từng nhà cung cấp.
- **Cơ chế dự phòng 4 tầng (mỗi hãng dùng đúng 1 tài khoản chính chủ của quán):**
  1. **Ưu tiên 1:** `Google AI Studio` (`gemini-4-hydrogen` — Free Tier)
  2. **Ưu tiên 2:** `Groq` (`llama-3.3-70b-versatile` — Free Tier)
  3. **Ưu tiên 3:** `OpenRouter` (nhóm model `:free` như Qwen / DeepSeek / Llama)
  4. **Ưu tiên 4:** `Cloudflare Workers AI` (dùng sẵn tài khoản Cloudflare của Chạm — Free 10.000 neurons/ngày)
  - *Nguyên tắc:* Nếu 1 Writer gặp lỗi mạng / `429` / bảo trì, hệ thống tự gọi nhà cung cấp dự phòng tiếp theo; nếu cả Đầu Não chạm giới hạn, tự chuyển sang Groq/OpenRouter để đảm bảo **không bao giờ đứt mạch đăng bài**.

---

## 4. Kiến Trúc Hạ Tầng Vận Hành `0 ₫/tháng`

| Thành phần | Công nghệ V2 đề xuất | Vai trò | Chi phí/tháng |
|---|---|---|---|
| **Web App & Bot Server** | **Node.js (Docker)** trên **Google Cloud Run (Always Free)** | Xử lý Hội đồng AI, Telegram Webhook, Facebook Graph API, báo cáo | **`0 ₫`** *(Free 2M req/tháng)* |
| **Bộ hẹn giờ (Cron)** | **Google Cloud Scheduler (Free 3 job)** | `07:30` tạo nháp · `08:00` báo cáo sáng · đăng bài theo giờ hẹn | **`0 ₫`** |
| **HTTPS & Tên miền** | HTTPS tự động của Cloud Run + subdomain **`bot.cham.info.vn`** (Cloudflare) | Endpoint bảo mật cho Telegram Webhook (khỏi cài Caddy/VPS) | **`0 ₫`** *(dùng sẵn `cham.info.vn`)* |
| **Database Hệ thống** | **Cloudflare D1** *(hoặc Supabase PostgreSQL Free)* | Lưu bản nháp, lịch sử 30 ngày, mã bài FB, số liệu 24h/7d/30d, log lỗi | **`0 ₫`** |
| **Nguồn Sản phẩm & Giá** | **Đọc trực tiếp API/D1 `cham-budget-db`** (`manage.cham.info.vn`) | Nguồn sự thật duy nhất cho 16 món & giá S/M/L (`15K–49K`) | **`0 ₫`** |
| **Bảng Kế hoạch** | **Google Sheet (Sheets API)** | Lịch đăng, Kho chủ đề, Guideline giọng văn, ghi ngược link bài & số liệu | **`0 ₫`** |
| **AI + Telegram + Facebook** | 4 API Free + Telegram Bot API + Facebook Graph API | Nghiên cứu, viết & biên tập bài, duyệt 1 chạm, tự đăng & đọc số liệu | **`0 ₫`** |
| **TỔNG CHI PHÍ DỰ KIẾN** | | *(Đặt Billing Alert `\$1` trên GCloud để kiểm soát tuyệt đối)* | **`0 ₫/tháng`** |

---

## 5. Luồng Vận Hành Song Song (Làm Trước Cả Tuần + Hằng Ngày) & Dashboard `bot.cham.info.vn`

1. **Chế độ Làm trước cả tuần (Batch Weekly):**
   - Nhắn **`/len_tuan`** trên Telegram (hoặc bấm nút trên `https://bot.cham.info.vn`) → Hệ thống đọc lịch 7 ngày tới, chạy Hội đồng 3 AI + Đầu Não và tạo sẵn bản nháp cho từng ngày.
   - Duyệt bài ngày nào → **Reply ảnh** trực tiếp vào tin nhắn ngày đó (Telegram lưu miễn phí bằng `telegram_file_id`, tùy chọn sao lưu song song sang thư mục Google Drive) → bấm **`🚀 Xác nhận đăng`** → bài chuyển sang **`🟢 Sẵn sàng đăng`**.
2. **Chế độ Tự động hằng ngày (chạy song song, không viết đè):**
   - **`07:30` mỗi sáng:** Nếu hôm nay **đã có bài `🟢 Sẵn sàng đăng`** từ đầu tuần → bot **không viết đè**, chỉ nhắc nhẹ 1 dòng kèm nút **Đổi bài**. Nếu hôm nay **chưa có bài** → bot tự chạy Hội đồng AI tạo nháp gửi duyệt.
   - **Tin đột xuất:** Gõ **`/bai_nong <ý tưởng>`** bất cứ lúc nào → AI viết trong ~15 giây để duyệt và đăng ngay.
3. **Thao tác duyệt 1 chạm qua Telegram** *(chỉ nhận lệnh từ Telegram ID của Nhung & Đức)*:
   - 4 nút dưới mỗi bản nháp: **`✅ Duyệt`** · **`🔄 Viết lại`** (đổi góc tiếp cận / lấy phương án #2) · **`✏️ Sửa`** (gõ yêu cầu) · **`❌ Bỏ`**.
   - **Nguyên tắc an toàn:** Chưa duyệt hoặc chưa có ảnh → **tuyệt đối không tự đăng**, chuyển trạng thái *"Lỡ giờ"* để người duyệt chọn đăng ngay hoặc bỏ.
4. **Web Dashboard quản trị (`https://bot.cham.info.vn` — Mobile & PC):**
   - Đăng nhập chung tài khoản **`nhung` / `duc`**.
   - Xem lịch & hàng chờ cả tuần kèm ảnh preview, xem hậu trường cả **3 bản nháp của 3 Writers + bản Final của Đầu Não**, sửa trực tiếp caption/đổi giờ đăng, chỉnh Guideline/bài mẫu/thứ tự 4 hãng API Free và xem báo cáo tương tác 24h / 7 ngày / 30 ngày.
5. **`08:00` sáng hôm sau — Báo cáo tương tác Telegram:** Tổng hợp Follower tăng/giảm, hiệu quả bài hôm qua, bài tốt nhất/kém nhất 7 ngày gần nhất và trạng thái bài hôm nay — đồng thời ghi ngược vào Google Sheet `Số liệu`.

---

## 6. Bộ 7 Nhóm Dữ Liệu Đầu Vào (Đã Chuẩn Hóa Sẵn Cho Chạm)

| Nhóm dữ liệu | Nguồn lưu trữ | Trạng thái hiện tại cho Chạm |
|---|---|---|
| **1. Hồ sơ Fanpage** | Google Sheet (`Guideline`) | Sẵn sàng: Giọng tối giản, gần gũi, tinh tế; xưng *"Chạm"* – *"bạn"*; tối đa 2–3 emoji |
| **2. Sản phẩm & Giá chuẩn** | **Tự động đọc từ D1** (`manage.cham.info.vn`) | **Đã có 100%:** 16 món × 3 size S/M/L (`15K–49K`), Topping `+5K/+7K` |
| **3. Tỉ lệ nhóm nội dung** | Google Sheet (`Lịch`) | Đề xuất: `40%` Bán hàng/Món · `30%` Kiến thức Đắk Lắk & 100% Matcha Shizuoka · `20%` Tương tác/Đời sống TP.HCM · `10%` Dịp lễ/Ưu đãi |
| **4. Bài mẫu (5–10 bài)** | Google Sheet (`Guideline`) | Cần Nhung/Đức dán thêm 5 bài ưng ý + 2 bài không thích để Đầu Não học gu |
| **5. Điều cấm (Guardrails)** | Khóa cứng trong Code + Sheet | **Đã có 100%:** Cấm *"Cầu Đất"*, cấm món *Coffee Kem Muối*, cấm chê đối thủ, cấm từ dễ bị Meta bóp reach |
| **6. Guideline Ảnh 4:5** | Khóa cứng trong Code + Sheet | **Đã có 100%:** 5 màu chuẩn Chạm, ly nắp bằng (`flat lid`), tối giản, font `Cham Optima` |
| **7. Tiêu chí nghiên cứu** | Google Sheet (`Tiêu chí`) | Dịp lễ tháng, thời tiết Sài Gòn, giờ tan tầm/trưa khu vực Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM |

---

## 7. Lộ Trình Triển Khai 3 Đợt & Checklist Chốt Trước Khi Code

### Lộ trình 3 Đợt
- **Đợt 1 (Ưu tiên triển khai ngay — ~3–5 ngày code & test):** Fanpage Facebook (1 bài/ngày) · Hội đồng 3 AI + Đầu Não · Google Sheet + đồng bộ giá D1 · Bot Telegram duyệt & gửi ảnh · Báo cáo 08:00 mỗi sáng · Chạy ổn định 2 tuần liên tục không lỗi đăng.
- **Đợt 2 (Instagram & Threads):** Dùng lại bài & ảnh đã duyệt ở Đợt 1; AI Đầu Não tự viết lại caption ngắn gọn riêng cho Instagram & Threads qua Meta Graph API.
- **Đợt 3 (TikTok & Phân tích thông minh):** AI tự động phân tích báo cáo 30 ngày để gợi ý khung giờ vàng và nhóm nội dung có tương tác cao nhất; đẩy kịch bản/ảnh lên nháp TikTok.

### Checklist 7 Việc Cần Chốt Để Bắt Đầu Code Đợt 1
- [ ] **1. Xác nhận hạ tầng:** Chốt chạy **Google Cloud Run Free** (`0 ₫/tháng`) + subdomain `bot.cham.info.vn` (đã có sẵn domain `cham.info.vn` trên Cloudflare).
- [ ] **2. Tạo 3–4 API Key Free (chính chủ):** Google AI Studio (`gemini-4-hydrogen`), Groq (`console.groq.com`), OpenRouter (`openrouter.ai`) + tận dụng Cloudflare Workers AI có sẵn.
- [ ] **3. Tạo Telegram Bot:** Tạo qua `@BotFather`, lấy `BOT_TOKEN` và Telegram User ID của Nhung & Đức.
- [ ] **4. Tạo App Meta for Developers:** Liên kết Fanpage Chạm Coffee & Tea để lấy Page Access Token dài hạn *(chế độ Development đủ dùng nội bộ, không cần Meta duyệt)*.
- [ ] **5. Tạo Google Sheet Kế hoạch:** Theo đúng 6 tab (`Lịch`, `Kho chủ đề`, `Tiêu chí`, `Guideline`, `Bài đăng`, `Số liệu`) — bỏ tab nhập giá thủ công vì đã nối thẳng D1.
- [ ] **6. Dán 5 bài mẫu ưng ý** vào tab `Guideline` để AI Đầu Não khóa đúng giọng văn của Nhung.
- [ ] **7. Chốt khung giờ mặc định:** Ví dụ `07:30` tạo nháp · `08:00` gửi báo cáo · `11:00` hoặc `14:00` đăng bài lên Fanpage.
