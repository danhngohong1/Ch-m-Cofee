# Quy trình Xử lý & Vận hành Dự án — Chạm Coffee & Tea

Tài liệu này hướng dẫn **quy trình chuẩn (SOP)** cho từng phân hệ kỹ thuật & thiết kế của dự án **Chạm Coffee & Tea**.
> Nếu bạn mới mở kho lưu trữ lần đầu, hãy đọc [`HANDOVER.md`](../HANDOVER.md) trước (~5 phút) để nắm bức tranh tổng thể, rồi quay lại đây khi thực hiện từng tác vụ cụ thể.

---

## 1. Checklist Bắt đầu trong 5 phút (Onboarding)

1. Đọc [`HANDOVER.md`](../HANDOVER.md) — nắm toàn bộ 3 hệ thống web, bảng giá 16 món × 3 size S/M/L, phân quyền nhân sự & danh sách file in ấn.
2. Đọc [`AGENTS.md`](../AGENTS.md) — nắm toàn bộ **Rule bắt buộc** (5 màu, font `Cham Optima`, ly nắp bằng, Đắk Lắk cấm "Cầu Đất", key `100% Matcha Uji không pha trộn`, không seed data giả).
3. Đọc [`CHANGELOG.md`](../CHANGELOG.md) — nắm **các quyết định đã chốt và các phương án đã bác bỏ** để không làm lại sai hướng.
4. Kéo code mới nhất trước khi làm:
   ```powershell
   git pull origin main
   ```

---

## 2. Bản đồ Công việc theo Phân hệ

| Phân hệ | Đường dẫn trong Repo | Hosting / Đầu ra | Tài liệu chi tiết |
|---|---|---|---|
| **Logo, Font & Ly tách nền** | `assets/svg/`, `assets/png/`, `assets/fonts/`, `assets/menu-cups/` | Vector gốc, font `Cham Optima`, bộ ly nắp bằng | [`docs/brand-guidelines.md`](brand-guidelines.md) |
| **Ấn phẩm In Ấn (Sẵn xưởng)** | `docs/*.html` → `assets/print/`, `assets/packaging/` | Menu A3, Standee 80×200 & 60×160, Tờ rơi A5, Visit Card, Bảng hiệu | [`HANDOVER.md`](../HANDOVER.md) (Mục 5) |
| **Công thức & Bảng giá Excel** | `docs/Cham-Menu-Gia-Cong-Thuc-S-M-L.xlsx` | Bảng giá 16 món × 3 size S/M/L & giá vốn nguyên liệu | [`HANDOVER.md`](../HANDOVER.md) (Mục 4) |
| **Website Chính** | `web/` | `https://cham.info.vn` (Cloudflare Pages) | [`docs/deploy-cloudflare-matbao.md`](deploy-cloudflare-matbao.md) |
| **Web Quản Trị Nội Bộ** | `budget/` + `functions/api/` | `https://manage.cham.info.vn` (Cloudflare Pages `cham-budget` + D1 `DB`) | [`docs/deploy-budget-subdomain.md`](deploy-budget-subdomain.md) |
| **Web POS Order & VietQR** | `menu/` + `functions/api/pos/` | `https://menu.cham.info.vn` (Cloudflare Pages `cham-menu` + D1 `DB`) | [`docs/deploy-menu-subdomain.md`](deploy-menu-subdomain.md) |

---

## 3. Quy trình Xử lý Từng Loại Công Việc (SOP)

### Quy trình A — Cập nhật Website Chính (`https://cham.info.vn`)
1. Sửa trực tiếp [`web/index.html`](../web/index.html) (menu, giá 3 size S/M/L, link Facebook/Instagram/TikTok/GrabFood/ShopeeFood, ảnh trong `web/images/`).
2. Giữ đồng bộ các thông tin chính thức (Địa chỉ `31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5`, Hotline/Zalo `0777 447 110`, Google Maps, giờ mở cửa `07:00 – 22:00`, key `100% Matcha Uji nguyên chất — không pha trộn`) trong cả JSON-LD, Hero, Menu, Ghé Quán và Footer.
3. Kiểm tra hiển thị cả **Mobile (`390×844`)** và **PC (`1280×820`)**.
4. `git push origin main` → Cloudflare Pages tự động cập nhật trong ~15–30 giây.

---

### Quy trình B — Bảo trì Web Quản Trị (`https://manage.cham.info.vn`)

> **Lưu ý quan trọng:** Tên miền cũ `budget.cham.info.vn` đã xóa hoàn toàn, nhưng thư mục build của Cloudflare Pages project `cham-budget` **vẫn là `budget/`**. Tuyệt đối KHÔNG xóa hoặc đổi tên thư mục `budget/`.

#### Khi sửa giao diện (Frontend)
1. Sửa file [`budget/index.html`](../budget/index.html) — gồm 4 phân hệ: **Sổ Quỹ**, **Giá Cost (3 size S/M/L)**, **Lịch Trực (tối đa 2 nhân sự/khung giờ)**, **Nhân Sự (tạo/sửa tài khoản nhân viên)**.
2. Giữ nguyên **Responsive Mobile + PC**:
   - Mobile (`< 900px`): 1 cột, bottom dock cho Sổ Quỹ/Giá Cost, Bottom Sheet, cột giờ bảng Lịch Trực ghim `sticky` bên trái.
   - Desktop (`>= 900px`): khung `1120px`, thanh 4 tab 1 hàng ngang, CTA góc phải topbar, Modal căn giữa.
3. Tuyệt đối **không thêm seed data giả** (Sổ Quỹ phải khởi động sạch từ `0 ₫`).

#### Khi sửa API hoặc Database (Backend)
1. Sửa file API chính tại thư mục gốc repo **`functions/api/`**:
   - `functions/api/transactions.js` (Sổ Quỹ)
   - `functions/api/costing.js` (Kho nguyên liệu & công thức 3 size)
   - `functions/api/staff.js` (Tài khoản nhân viên)
   - `functions/api/shifts.js` (Ca trực 2 nhân sự/giờ & tính công)
2. **Bắt buộc copy đồng bộ** toàn bộ sang `budget/functions/api/`:
   ```powershell
   Copy-Item functions\api\*.js budget\functions\api\ -Force
   Copy-Item functions\api\pos\*.js budget\functions\api\pos\ -Force
   ```
3. Kiểm tra đồng bộ thực tế trên `https://manage.cham.info.vn`: góc trên phải hiện chấm xanh **`● Cloud D1`**.

---

### Quy trình C — Bảo trì Web POS Order & VietQR (`https://menu.cham.info.vn`)
1. Sửa giao diện tại [`menu/index.html`](../menu/index.html) (giữ lưới responsive 2 cột Mobile / 2–3 cột + giỏ hàng cố định phải trên Tablet & PC; giữ highlight rõ ô size S/M/L đang chọn).
2. Khi sửa API trong `functions/api/pos/` (`_auth.js`, `auth.js`, `orders.js`, `settings.js`, `summary.js`), **bắt buộc copy đồng bộ** sang cả `menu/functions/api/pos/` và `budget/functions/api/pos/`:
   ```powershell
   Copy-Item functions\api\pos\*.js menu\functions\api\pos\ -Force
   Copy-Item functions\api\pos\*.js budget\functions\api\pos\ -Force
   ```

---

### Quy trình D — Chỉnh sửa & Xuất File In Ấn (Menu A3, Standee, Tờ rơi A5, Visit Card)
1. Chỉnh sửa trực tiếp file nguồn HTML tương ứng trong `docs/`:
   - `docs/menu-visual-a3.html`
   - `docs/standee-mua2tang1-80x200cm.html` & `docs/standee-mua2tang1-60x160cm.html`
   - `docs/flyer-mua2tang1-a5.html`
   - `docs/visit-card-spec.html`
2. Đảm bảo tuân thủ tuyệt đối:
   - Font **`Cham Optima`**, 5 màu chuẩn, ly **nắp bằng**, nguồn cà phê **Đắk Lắk**, key **`100% Matcha Uji · Không pha trộn`**, QR Zalo `0777 447 110`, địa chỉ `31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5`.
   - **KHÔNG dùng CSS `radial-gradient()`** (gây lỗi ám hồng `/ShadingType 3` khi in) — dùng ảnh nền phẳng `assets/print/bg-blend-*.png`.
3. Xuất PDF bằng Microsoft Edge Headless (dùng lệnh PowerShell trong [`HANDOVER.md`](../HANDOVER.md) Mục 5.3) và **xác nhận `ShadingType3=0`** trước khi gửi xưởng in hoặc commit.

---

## 4. Checklist Nghiệm thu Trước Khi Push (QA Gate)

- [ ] **Không có từ cấm / thông tin cũ (`Cầu Đất`, `Coffee Kem Muối`, `09xx`, `seed-`):**
  ```powershell
  Select-String -Path "web\index.html","docs\*.html","AGENTS.md","README.md" -Pattern "Cầu Đất|09xx xxx xxx|seed-|Coffee Kem Muối"
  ```
- [ ] **API đã đồng bộ** giữa `functions/api/` với `budget/functions/api/` và `menu/functions/api/`.
- [ ] **Kiểm tra hiển thị 2 màn hình:** Mobile `390×844` và PC `1280×820` không tràn ngang, không cắt chữ.
- [ ] **Nếu xuất lại PDF in ấn:** Đã kiểm tra `ShadingType3=0` và mở xem trực quan không chồng chữ.
- [ ] **Cập nhật lịch sử:** Ghi 1 dòng vào [`CHANGELOG.md`](../CHANGELOG.md) nếu có quyết định lớn mới.

---

## 5. Việc Có Thể Làm Tiếp (Optional Next Backlog)

1. Gắn link mạng xã hội / app giao hàng chính thức (Facebook, Instagram, TikTok, GrabFood, ShopeeFood) vào [`web/index.html`](../web/index.html) khi quán mở gian hàng.
2. Thay ảnh mockup mặt tiền & đồ uống trong `web/images/` bằng ảnh chụp thực tế tại quán `31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5` sau khi khai trương.
3. Khi đổi chương trình khuyến mãi mới (thay cho "Mua 2 Tặng 1"), nhân bản `docs/standee-mua2tang1-80x200cm.html` & `docs/flyer-mua2tang1-a5.html`, giữ nguyên bộ khung `Cham Optima` + bộ ly tách nền `assets/menu-cups/` + nền phẳng `bg-blend-*.png`.
