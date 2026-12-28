# AGENTS.md — Quy tắc Bắt buộc & Hướng dẫn Làm việc Dự án Chạm Coffee & Tea

> **Dành cho cả Developer, Designer và AI Coding Agent.**
> Đọc kỹ file này **trước khi chỉnh sửa bất kỳ file nào** trong kho lưu trữ `danhngohong1/Ch-m-Cofee`.

---

## 1. Thông tin Chính thức của Quán (Single Source of Truth)

| Hạng mục | Giá trị chính thức |
|---|---|
| **Tên thương hiệu** | **Chạm Coffee & Tea** *(wordmark viết hoa: `CHẠM / COFFEE & TEA`, icon rút gọn: `C.`)* |
| **Địa chỉ quán** | **`31 Nguyễn Văn Cừ, P. Chợ Quán, TP.HCM`** *(KHÔNG ghi "Quận 5" hay "Q.5" theo địa giới mới)* |
| **Website chính** | `https://cham.info.vn` *(Cloudflare Pages — build output: `web`)* |
| **Web Quản Trị (Sổ Quỹ, Giá Cost & Ca Trực)** | `https://manage.cham.info.vn` *(Cloudflare Pages — build output: `budget` + D1 `DB`)* |
| **Web POS Order & VietQR** | `https://menu.cham.info.vn` *(Cloudflare Pages — build output: `menu` + D1 `DB` + RBAC Auth)* |
| **Google Maps** | `https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9` |
| **Hotline / Zalo** | `0777 447 110` (`tel:0777447110` · `https://zalo.me/0777447110`) |
| **Giờ mở cửa** | `Thứ 2 – Chủ Nhật · 07:00 – 22:00` |
| **Tagline chính** | **`Sống là Chạm.`** |
| **Tagline mở rộng 1** | `Sống là Chạm — Chạm hương nguyên bản, chạm khoảng bình an.` |
| **Tagline mở rộng 2** | `Sống là Chạm — Chạm vị đậm, chậm nhịp yên.` |
| **Nguồn nguyên liệu** | Cà phê thủ công **Đắk Lắk** (Tây Nguyên) & **100% Matcha Shizuoka Nhật Bản (không pha trộn matcha khác)** |
| **Key truyền thông Matcha** | **`100% Matcha Shizuoka nguyên chất — Không pha trộn matcha khác.`** |
| **Thành viên quỹ chung** | `Nhung`, `Đức` |

---

## 2. Quy tắc Thương hiệu Bắt buộc (Brand Rules — Không được vi phạm)

1. **Hệ màu cố định 5 màu** — tuyệt đối KHÔNG đổi sang tông nâu/be đại trà hay thêm màu ngoài bảng chuẩn:
   - `Chạm Ocean Blue` *(Xanh Biển Sâu)*: `#0B4F8A` · CMYK `96 62 12 6`
   - `Matcha Mist` *(Xanh Matcha Kem)*: `#DCE6C9` · CMYK `14 2 24 0`
   - `Ink Black` *(Đen Mực)*: `#111315` · CMYK `75 68 65 88` *(chữ đen cỡ nhỏ ≤ 12pt khi in dùng `C0 M0 Y0 K100`)*
   - `Pure White` *(Trắng Tinh Khiết)*: `#FFFFFF` · CMYK `0 0 0 0`
   - `Sea Mist` *(Xám Lạnh Nhẹ)*: `#F5F7FA` · CMYK `3 2 1 0`
2. **Hệ Font cố định (BẮT BUỘC cho toàn bộ ấn phẩm thiết kế từ nay về sau):**
   - **Toàn bộ thiết kế ấn phẩm thương hiệu (Menu, Standee, Banner, Tờ rơi, Visit Card, Social, Mockup):** BẮT BUỘC sử dụng **font độc quyền của Chạm — `Cham Optima`** (`assets/fonts/ChamOptima-Regular.woff` / `.ttf`).
   - Giao diện ứng dụng web (`web/`, `budget/`, `menu/`): **`Be Vietnam Pro`** kết hợp **`IBM Plex Mono`** (`font-variant-numeric: tabular-nums`) cho số tiền, giá bán, giờ mở cửa, nhãn kỹ thuật.
3. **Logo, Biểu tượng & Quy chuẩn Ly Nước:**
   - Luôn dùng file vector gốc trong [`assets/svg/`](assets/svg/) hoặc [`assets/png/primary/`](assets/png/primary/) (High-Fashion Modulated Sans, đuôi chữ micro-rounded, chấm tròn Ocean Blue dưới chữ `Ạ`).
   - KHÔNG tự gõ chữ `CHẠM` bằng font chữ thông thường thay cho vector logo; khi ghép lên ly nước phải dùng ly trơn rồi ghép trực tiếp file logo vector gốc.
   - **Quy chuẩn nắp ly lạnh:** Toàn bộ ly nhựa lạnh trên mọi thiết kế (bộ ly tách nền, Menu, Standee, Banner, Mockup) **BẮT BUỘC dùng ly NẮP BẰNG (flat lid)** — **TUYỆT ĐỐI KHÔNG dùng nắp bán cầu (dome lid)**.
   - Bảng hiệu mặt bằng tuân thủ đúng phương án đã chốt: **1 hộp đèn `CHẠM` duy nhất**, còn lại dùng **biểu tượng `C.`** (tránh lặp chữ `CHẠM` nhiều lần).
4. **Quy tắc Nội dung & Từ khóa Cấm:**
   - Nguồn cà phê **chỉ ghi Đắk Lắk** (hoặc Tây Nguyên — Đắk Lắk). **TUYỆT ĐỐI KHÔNG dùng từ "Cầu Đất"**.
   - Key truyền thông Matcha bắt buộc: **100% Matcha Shizuoka nguyên chất — không pha trộn matcha khác** (luôn nhấn mạnh khi giới thiệu nhóm Matcha trên website, menu, tờ rơi, standee và social).
   - Phong cách thiết kế **thuần tối giản (Pure Minimalist)**: không thêm hình ly/ảnh rườm rà vào banner Digital Kit, không dùng emoji thay cho icon SVG trong giao diện web.
   - Luôn giữ các thông tin liên hệ chính thức đồng bộ ở tất cả các file khi có cập nhật (`web/index.html`, `docs/brand-guidelines.md`, `docs/website-plan.md`, `docs/website-preview.html`, `README.md`).

---

## 3. Quy tắc Kỹ thuật & Kiến trúc (Technical Rules)

### 3.1. Website chính (`web/` → `https://cham.info.vn`)
- Là website tĩnh siêu nhẹ (1 file `web/index.html` + ảnh trong `web/images/` + icons + `robots.txt` + `sitemap.xml` + `_headers`).
- Mọi chỉnh sửa nội dung, giá bán, link mạng xã hội / GrabFood / ShopeeFood đều làm trong `web/index.html`.
- Giữ nguyên thẻ SEO (`canonical`, Open Graph, `application/ld+json` `CafeOrCoffeeShop`) và đường dẫn ảnh tương đối `./images/...`.

### 3.2. App Quản Trị Nội Bộ (`budget/` + `functions/` → `https://manage.cham.info.vn`)
- **QUY TẮC QUAN TRỌNG NHẤT — Cloudflare Pages Functions Path:**
  - Khi Cloudflare Pages deploy project với `Root directory = /` và `Build output directory = budget`, Cloudflare **CHỈ nhận API Function tại thư mục gốc repo**: **`/functions/api/transactions.js`**.
  - Nếu sửa API, **BẮT BUỘC sửa tại `functions/api/transactions.js`** và copy đồng bộ sang `budget/functions/api/transactions.js` để dự phòng trường hợp đổi root directory sang `budget/`.
- **Binding Database Cloudflare D1:**
  - Tên biến binding bắt buộc là **`DB`** (tương ứng `context.env.DB`).
  - Bảng dữ liệu tạo từ [`budget/schema.sql`](budget/schema.sql) (bảng `transactions`).
- **TUYỆT ĐỐI KHÔNG chèn dữ liệu mẫu (Zero Seed/Fake Data):**
  - App phải khởi động sạch ở **`0 ₫`** khi chưa có giao dịch. Không tạo dữ liệu demo/mock trong `localStorage` hay D1.
  - Giữ `cache: "no-store"` khi gọi `GET /api/transactions` và giữ nút **Làm mới (Refresh)** để Nhung & Đức đồng bộ tức thời giữa nhiều điện thoại.
- **Giao diện Responsive 2 chế độ (Dual-Layout):**
  - **Mobile (`< 900px`):** 1 cột gọn gàng chuẩn app tài chính, 2 nút `+ Ghi chi tiêu` và `↑ Nạp quỹ` cố định dưới đáy màn hình, mở form trượt **Bottom Sheet**.
  - **Desktop (`>= 900px`):** Khung rộng `1120px`, 2 nút CTA đưa lên góc phải topbar (ẩn bottom dock), hero 2 cột, bộ lọc 1 hàng, nội dung 2 cột (`Cơ cấu chi tiêu` sticky trái + `Lịch sử giao dịch` phải), mở form **Modal căn giữa**.
- **Nghiệp vụ cố định của Sổ Quỹ:**
  - **Người dùng (`person`):** chỉ 2 lựa chọn `Nhung`, `Đức`.
  - **Mục chi (`category`):** đúng 6 mục: `Mặt bằng`, `Nguyên liệu`, `Thiết bị`, `Chi phí duy trì`, `Nhân sự`, `Khác`.
  - **Loại giao dịch (`type`):** `expense` (Ghi chi tiêu) và `deposit` (Nạp vào quỹ chung).
  - **Bộ lọc thời gian:** `Tất cả`, `Tuần này`, `Tháng này`, `Chọn ngày` (từ ngày → đến ngày).
  - Giữ `<meta name="robots" content="noindex, nofollow" />` vì đây là trang quản trị nội bộ.

### 3.3. Quy tắc File SVG & In ấn
- Trong file `.svg` / HTML inline SVG, mọi ký tự `&` (như `Coffee & Tea`) trong `<title>` hoặc thuộc tính XML **phải escape thành `&amp;`** để `rsvg-convert` / trình duyệt không báo lỗi XML parse.
- Toàn bộ file in ấn (Standee, Tờ rơi A5, Visit Card, Giấy chống tràn, Menu) phải tuân theo thông số trong [`docs/brand-guidelines.md`](docs/brand-guidelines.md) (CMYK, bleed, vùng an toàn, QR tối thiểu 18×18mm / 22×22mm / 10×10cm).

### 3.4. Bảo mật & Kho lưu trữ
- **KHÔNG commit** token, API key, Cloudflare D1 Database ID riêng tư, hoặc ảnh/file không thuộc dự án Chạm Coffee & Tea.
- Giữ repo sạch, chỉ chứa tài sản và mã nguồn của Chạm Coffee & Tea.

---

## 4. Quy trình Kiểm tra Trước khi Commit & Push

1. **Kiểm tra thị giác (khi sửa HTML/CSS):**
   - Test ở cả 2 kích thước: **Mobile `390×844`** và **Desktop `1280×820`**.
   - Đảm bảo không tràn ngang, không cắt chữ trên nút/pill, nút chạm mobile cao `>= 36–44px`.
2. **Kiểm tra dữ liệu & quy chuẩn:**
   - Chạy kiểm tra nhanh không còn từ khóa cấm / thông tin cũ:
     ```bash
     rg -i "cầu đất|09xx xxx xxx|FDFLviNYdWwpEEvF9|seed-" --glob '!.git' .
     ```
   - Nếu sửa `functions/api/transactions.js`, kiểm tra đã đồng bộ với `budget/functions/api/transactions.js`:
     ```bash
     diff -u functions/api/transactions.js budget/functions/api/transactions.js
     ```
3. **Quy ước Commit Message (Conventional Commits):**
   - `feat(scope): ...` — tính năng mới (`web`, `budget`, `brand`, `packaging`, `mockups`)
   - `fix(scope): ...` — sửa lỗi
   - `docs(scope): ...` — cập nhật tài liệu, quy chuẩn, hướng dẫn
   - `chore(scope): ...` — cập nhật link, cấu hình, dọn dẹp
4. **Push lên `origin/main`:** Cloudflare Pages tự động build & deploy trong ~15–30 giây sau khi push.

---

## 5. Tài liệu Liên quan Cần Đọc Tiếp

- **Sổ tay Bàn giao Toàn diện (Đọc đầu tiên cho người mới):** [`HANDOVER.md`](HANDOVER.md)
- Quy trình xử lý & vận hành chi tiết (SOP): [`docs/WORKFLOW.md`](docs/WORKFLOW.md)
- Lịch sử dự án & các quyết định đã chốt: [`CHANGELOG.md`](CHANGELOG.md)
- Brand Guidelines & thông số in ấn đầy đủ: [`docs/brand-guidelines.md`](docs/brand-guidelines.md)
- Hướng dẫn deploy Website (`cham.info.vn`), Quản trị (`manage.cham.info.vn`), POS (`menu.cham.info.vn`): [`docs/deploy-cloudflare-matbao.md`](docs/deploy-cloudflare-matbao.md) · [`docs/deploy-budget-subdomain.md`](docs/deploy-budget-subdomain.md) · [`docs/deploy-menu-subdomain.md`](docs/deploy-menu-subdomain.md)
