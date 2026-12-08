# Quy trình Xử lý & Vận hành Dự án — Chạm Coffee & Tea

Tài liệu này giúp **người mới tiếp nhận dự án** (Developer, Designer, Quản trị quán hoặc AI Agent) nắm được toàn bộ quy trình xử lý từ A–Z và vào làm chuẩn ngay lập tức.

---

## 1. Checklist Bắt đầu trong 5 phút (Onboarding)

Khi nhận repo `danhngohong1/Ch-m-Cofee`, thực hiện đúng 4 bước sau trước khi sửa bất kỳ file nào:

1. Đọc [`AGENTS.md`](../AGENTS.md) — nắm toàn bộ **Rule bắt buộc** (màu sắc, font, từ cấm, đường dẫn API Cloudflare, không seed data giả).
2. Đọc [`CHANGELOG.md`](../CHANGELOG.md) — nắm **lịch sử các quyết định đã chốt** và **những thứ chủ quán đã từ chối** để không làm lại sai hướng.
3. Mở [`README.md`](../README.md) và [`docs/brand-guidelines.md`](brand-guidelines.md) — xem cấu trúc thư mục, logo gốc, thông số bao bì & ấn phẩm in.
4. Kéo code mới nhất trước khi làm:
   ```bash
   git pull origin main
   ```

---

## 2. Bản đồ Công việc theo Phân hệ

| Phân hệ | Đường dẫn trong Repo | Hosting / Đầu ra | Tài liệu chi tiết |
|---|---|---|---|
| **Logo & Nhận diện** | `assets/svg/`, `assets/png/`, `assets/web-icons/` | File vector gốc & PNG trong suốt | [`docs/brand-guidelines.md`](brand-guidelines.md) |
| **Bao bì & Ấn phẩm in** | `assets/packaging/`, `docs/menu-system.html` | File gửi xưởng in (300 DPI / Vector) | [`docs/brand-guidelines.md`](brand-guidelines.md) (Mục 6) |
| **Digital Kit (Banner)** | `assets/digital/`, `docs/digital-kit.html` | Ảnh upload Facebook, Maps, Grab, Shopee | [`docs/digital-kit.html`](digital-kit.html) |
| **Mockup trình bày** | `mockups/` | Ảnh minh họa ly, túi, bảng hiệu mặt bằng | [`README.md`](../README.md) |
| **Website Chính** | `web/` | `https://cham.info.vn` (Cloudflare Pages) | [`docs/deploy-cloudflare-matbao.md`](deploy-cloudflare-matbao.md) |
| **App Sổ Quỹ Nội bộ** | `budget/` + `functions/` | `https://budget.cham.info.vn` (Cloudflare Pages + D1) | [`docs/deploy-budget-subdomain.md`](deploy-budget-subdomain.md) |

---

## 3. Quy trình Xử lý Từng Loại Công Việc (SOP)

### Quy trình A — Cập nhật Website Chính (`https://cham.info.vn`)
1. Mở [`web/index.html`](../web/index.html) để sửa nội dung (menu, giá bán, link Facebook/Instagram/TikTok/GrabFood/ShopeeFood, địa chỉ, hình ảnh).
2. Nếu thay ảnh sản phẩm hoặc mặt tiền:
   - Lưu ảnh mới đã tối ưu dung lượng vào `web/images/`.
   - Giữ đúng tên file hoặc cập nhật lại thẻ `<img src="./images/...">` kèm `alt` tiếng Việt mô tả rõ.
3. Nếu thay đổi thông tin liên hệ (SĐT, Zalo, Google Maps, địa chỉ):
   - Cập nhật đồng thời trong:
     - JSON-LD `<script type="application/ld+json">` ở đầu `web/index.html`
     - Các nút CTA ở phần Hero, mục Ghé Quán (`#visit`), Footer và Delivery Modal
     - Các file tài liệu liên quan (`docs/brand-guidelines.md`, `docs/website-plan.md`, `README.md`).
4. Kiểm thử hiển thị ở cả **Mobile (390px)** và **Desktop (1280px)**.
5. Commit & push lên `main` → Cloudflare Pages tự động cập nhật `https://cham.info.vn` trong ~15–30 giây.

---

### Quy trình B — Chỉnh sửa & Bảo trì App Sổ Quỹ (`https://budget.cham.info.vn`)

#### Khi sửa giao diện (Frontend)
1. Sửa trực tiếp file [`budget/index.html`](../budget/index.html).
2. Giữ nguyên **2 chế độ hiển thị**:
   - Mobile (`< 900px`): 1 cột, thanh nút nổi dưới đáy + Bottom Sheet.
   - Desktop (`>= 900px`): khung `1120px`, nút CTA ở topbar + lưới 2 cột + Modal căn giữa.
3. Kiểm tra kỹ:
   - Không thêm dữ liệu mẫu (`seed`).
   - Giữ đủ 6 mục chi (`Mặt bằng`, `Nguyên liệu`, `Thiết bị`, `Chi phí duy trì`, `Nhân sự`, `Khác`) và 2 thành viên (`Nhung`, `Đức`).
   - Giữ bộ lọc `Tất cả`, `Tuần này`, `Tháng này`, `Chọn ngày` và tính năng **Xuất CSV** + **Làm mới**.

#### Khi sửa API hoặc cấu trúc Database (Backend)
1. Sửa file API chính tại **`functions/api/transactions.js`** (ở thư mục gốc repo — đây là file Cloudflare Pages đọc khi build output là `budget`).
2. Copy y hệt sang `budget/functions/api/transactions.js` để luôn đồng bộ:
   ```bash
   cp functions/api/transactions.js budget/functions/api/transactions.js
   ```
3. Nếu thêm cột mới vào Database:
   - Cập nhật [`budget/schema.sql`](../budget/schema.sql).
   - Hướng dẫn chủ quán chạy câu lệnh `ALTER TABLE` tương ứng trong **Cloudflare Dashboard → Storage & Databases → D1 → Console**.
4. Kiểm tra trạng thái đồng bộ trên production:
   - Mở `https://budget.cham.info.vn`, góc trên phải hiển thị chấm xanh **`● Cloud D1`**.
   - Nếu hiển thị chấm cam **`● Lưu máy`**, kiểm tra lại trong Cloudflare Pages:
     - `Settings → Functions → D1 database bindings`: biến tên **`DB`** đã gắn đúng database chưa?
     - Có redeploy sau khi gắn binding chưa?
     - File `functions/api/transactions.js` có nằm ở thư mục gốc repo không?

---

### Quy trình C — Thiết kế & Xuất File In Ấn (Standee, Tờ rơi A5, Visit Card, Menu, Bao bì)
1. Đọc thông số kích thước, bleed, chất liệu và vùng an toàn tại **Mục 6** trong [`docs/brand-guidelines.md`](brand-guidelines.md).
2. Luôn lấy vector logo từ [`assets/svg/`](../assets/svg/) (ưu tiên `primary/` và `icon/`).
3. Kiểm tra thông tin in bắt buộc trên ấn phẩm:
   - Tagline: **`Sống là Chạm.`** (hoặc bản mở rộng 1 / 2)
   - Hotline / Zalo: **`0777 447 110`**
   - Giờ mở cửa: **`07:00 – 22:00`**
   - Website: **`cham.info.vn`**
   - Mã QR Google Maps: trỏ chính xác về **`https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9`**
   - Nguồn cà phê: **Đắk Lắk** (tuyệt đối không ghi Cầu Đất).
4. Trước khi giao xưởng in:
   - Chuyển sang hệ màu CMYK đúng mã trong Brand Guidelines.
   - Convert toàn bộ font sang Outlines (đường path).
   - Đặt file nguồn (`.svg`/`.html`) và ảnh xem trước/in ấn vào đúng thư mục `assets/packaging/` hoặc `assets/print/` và cập nhật `README.md`.

---

## 4. Checklist Nghiệm thu Trước Khi Push (QA Gate)

Trước khi chạy `git push origin main`, kiểm tra đủ 5 mục sau:

- [ ] **Không có từ cấm / thông tin cũ:**
  ```bash
  rg -i "cầu đất|09xx xxx xxx|FDFLviNYdWwpEEvF9|seed-" --glob '!.git' .
  ```
- [ ] **API đồng bộ (nếu có đụng `budget/` hoặc `functions/`):**
  ```bash
  diff -u functions/api/transactions.js budget/functions/api/transactions.js
  ```
- [ ] **Kiểm tra hiển thị 2 màn hình:** Mobile `390×844` và Desktop `1280×820` không lỗi bố cục, không cắt chữ.
- [ ] **Không lọt file rác / file bí mật:** Chạy `git status` kiểm tra chỉ commit các file thuộc dự án Chạm Coffee & Tea.
- [ ] **Cập nhật lịch sử:** Nếu có thay đổi quan trọng hoặc quyết định mới của chủ quán, ghi ngắn gọn 1 dòng vào [`CHANGELOG.md`](../CHANGELOG.md).

---

## 5. Danh mục Việc Cần Làm Tiếp (Next Backlog)

Những hạng mục còn chờ thông tin từ chủ quán hoặc sẵn sàng triển khai ở giai đoạn tiếp theo:

1. **Xuất file thiết kế sẵn in** cho bộ ấn phẩm khai trương (đã có quy chuẩn tại `docs/brand-guidelines.md` Mục 6.4):
   - Standee `60×160 cm` (có sẵn mã QR `https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9` & Hotline/Zalo `0777 447 110`)
   - Tờ rơi `A5` 2 mặt
   - Visit Card `90×54 mm` 2 mặt (có thể tích hợp thẻ tích điểm icon `C.`)
2. **Cập nhật Menu & Giá bán chính thức** trên cả `web/index.html` và `docs/menu-system.html` khi chủ quán chốt bảng giá cuối.
3. **Gắn link kênh bán hàng chính thức** khi mở gian hàng: Facebook Fanpage, Instagram, TikTok, GrabFood, ShopeeFood trong `web/index.html`.
4. **Ảnh chụp thực tế quán & đồ uống** sau khi thi công xong bảng hiệu để thay thế ảnh mockup trong `web/images/`.
5. *(Tùy chọn bảo mật nội bộ)* Bật **Cloudflare Zero Trust Access** miễn phí cho `budget.cham.info.vn` để chỉ 2 email của Nhung & Đức truy cập được.
