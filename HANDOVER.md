# SỔ TAY BÀN GIAO TOÀN DIỆN — CHẠM COFFEE & TEA

> **Dành cho bất kỳ ai tiếp nhận dự án (Chủ quán, Quản lý, Developer, Designer, AI Agent).**
> Đọc trọn file này (~5 phút) là có thể vận hành, chỉnh sửa web, quản lý nhân sự, cập nhật giá bán và xuất file gửi xưởng in chuẩn 100% mà không cần hỏi lại lịch sử cũ.

---

## 1. Thông Tin Chính Thức Của Quán (Single Source of Truth)

| Hạng mục | Giá trị chính thức (Bắt buộc dùng đồng bộ mọi nơi) |
|---|---|
| **Tên thương hiệu** | **Chạm Coffee & Tea** *(wordmark: `CHẠM / COFFEE & TEA`, icon: `C.`)* |
| **Địa chỉ quán** | **`31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5`** |
| **Hotline / Zalo** | **`0777 447 110`** (`tel:0777447110` · `https://zalo.me/0777447110`) |
| **Giờ mở cửa** | **`Thứ 2 – Chủ Nhật · 07:00 – 22:00`** |
| **Google Maps** | `https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9` |
| **Website giới thiệu** | **`https://cham.info.vn`** |
| **Web Quản trị nội bộ** | **`https://manage.cham.info.vn`** *(Tên miền cũ `budget.cham.info.vn` đã xóa hoàn toàn)* |
| **Web POS Order & VietQR** | **`https://menu.cham.info.vn`** |
| **Bot Fanpage & Dashboard AI** | **`https://bot.cham.info.vn`** *(Cloudflare Workers `cham-fanpage-bot` — hiện đang tạm tắt cho tới khi chủ quán bật lại)* |
| **Tagline chính** | **`Sống là Chạm.`** |
| **Tagline mở rộng** | `Sống là Chạm — Chạm hương nguyên bản, chạm khoảng bình an.` / `Chạm vị đậm, chậm nhịp yên.` |
| **Key Cà phê** | Cà phê thủ công **Đắk Lắk** (Tây Nguyên) — **TUYỆT ĐỐI KHÔNG dùng từ "Cầu Đất"** |
| **Key Matcha (BẮT BUỘC)** | **`100% Matcha Shizuoka nguyên chất — Không pha trộn matcha khác.`** *(Rút gọn trên nhãn/menu: `100% Matcha Shizuoka · Không pha trộn`)* |
| **4 món Signature** | `Coffee Sữa Đá` · `Trà bưởi` · `Matcha latte` · `Sữa tươi bơ` *(không gắn nhãn "Best")* |
| **Quản trị viên (Admin)** | **`nhung`** (Nhung) & **`duc`** (Đức) |

---

## 2. Bản Đồ 4 Hệ Thống Web & Hạ Tầng Cloudflare

Toàn bộ mã nguồn nằm trong 1 kho GitHub duy nhất: **`danhngohong1/Ch-m-Cofee`** (nhánh `main`). Mỗi lần `git push origin main`, Cloudflare Pages/Workers tự động build & deploy trong **15–30 giây**.

| Web | Tên miền | Cloudflare Project | Thư mục / Config | API Functions | Database |
|---|---|---|---|---|---|
| **1. Website chính** | `https://cham.info.vn` | Pages `cham-web` *(hoặc project chính)* | `web` | *(tĩnh)* | — |
| **2. Web Quản trị** | `https://manage.cham.info.vn` | Pages `cham-budget` | **`budget`** *(KHÔNG đổi tên/xóa thư mục `budget/`!)* | `functions/api/*` *(đồng bộ sang `budget/functions/api/*`)* | D1 binding **`DB`** (`cham-budget-db`) |
| **3. Web POS Order** | `https://menu.cham.info.vn` | Pages `cham-menu` | `menu` | `functions/api/pos/*` *(đồng bộ sang `menu/functions/api/pos/*`)* | Dùng chung D1 binding **`DB`** (`cham-budget-db`) |
| **4. Bot Fanpage AI** | `https://bot.cham.info.vn` | Workers **`cham-fanpage-bot`** | `bot/` (`bot/wrangler.jsonc`) | `bot/src/worker.js` + 3 Cron Triggers | D1 **`DB`** (`social_bot_state` + đọc live `costing_state`) + Workers **`AI`** |

### Quy tắc kỹ thuật sống còn (KHÔNG được phá vỡ)
1. **Không xóa thư mục `budget/`:** Dù tên miền `budget.cham.info.vn` đã xóa và đổi sang `manage.cham.info.vn`, Cloudflare Pages project `cham-budget` vẫn đang trỏ `Build output directory = budget`.
2. **Đường dẫn Cloudflare Pages Functions:** Khi `Root directory = /`, Cloudflare đọc Functions tại thư mục gốc **`/functions/api/...`**. Mỗi khi sửa bất kỳ file nào trong `functions/api/`, **BẮT BUỘC copy đồng bộ**:
   - `functions/api/*.js` → `budget/functions/api/*.js`
   - `functions/api/pos/*.js` → `menu/functions/api/pos/*.js`
3. **Database Cloudflare D1 (binding `DB`):** Các bảng được khởi tạo/nâng cấp tự động trong code + lưu tham chiếu tại [`budget/schema.sql`](budget/schema.sql):
   - `transactions` — Sổ quỹ chung (chi tiêu 6 mục + nạp quỹ của Nhung/Đức). **KHÔNG bao giờ seed dữ liệu giả** (phải khởi động sạch từ `0 ₫`).
   - `costing_state` — Kho nguyên liệu & công thức **27 món × 3 size S/M/L** + giá bán (đồng bộ trực tiếp sang POS `menu.cham.info.vn`).
   - `staff_users` — Tài khoản nhân viên (tên, username, mật khẩu hash, đơn giá/giờ, trạng thái hoạt động).
   - `shifts` — Lịch đăng ký ca trực theo ngày & khung giờ (`07:00 – 22:00`), ràng buộc `UNIQUE(shift_date, shift_hour, username)`, **tối đa 2 nhân sự / khung giờ** (nhân viên được tự xóa lịch trực của chính mình).
   - `orders` & `pos_settings` — Đơn hàng POS (tiền mặt / VietQR / GrabFood + giờ nhập đơn `HH:mm` + topping + import PDF GrabFood), doanh thu/lợi nhuận và cấu hình VietQR.
4. **Responsive bắt buộc cho cả Mobile & PC:** Mọi thay đổi giao diện trên cả 3 web phải kiểm tra trên **Mobile (`390×844`)** và **PC (`1280×820`)** — không tràn ngang, nút bấm mobile cao `≥ 36–44px`.

---

## 3. Hướng Dẫn Vận Hành Hằng Ngày (Dành cho Chủ Quán & Nhân Viên)

### 3.1. Quản lý Tài khoản Nhân sự & Ca Trực (`https://manage.cham.info.vn`)
- **Phân quyền:**
  - **Admin (`nhung`, `duc`):** Truy cập trọn bộ trên web hợp nhất `manage.cham.info.vn`: **Sổ Quỹ**, **Giá Cost**, **Lịch Trực**, **Nhân Sự**, **POS & Doanh Thu** (tổng bán mỗi ngày chia Tiền mặt / VietQR / GrabFood + Import PDF GrabFood).
  - **Nhân viên (tạo bởi Admin):** Đăng nhập `manage.cham.info.vn` chỉ thấy tab **Lịch Trực** (đăng ký ca, tự xóa lịch trực của bản thân & xem tổng giờ làm) và tab **POS Order**. Dùng chung đúng tài khoản này trên `menu.cham.info.vn`.
- **Cách tạo tài khoản nhân viên:**
  1. Nhung/Đức đăng nhập `manage.cham.info.vn` → chọn tab **Nhân Sự**.
  2. Bấm **`+ Tạo tài khoản nhân viên`** → nhập Tên hiển thị, Username (viết liền không dấu), Mật khẩu, Đơn giá/giờ (VNĐ) → Lưu.
- **Cách đăng ký ca trực (Tối đa 2 nhân sự / khung giờ):**
  1. Bảng lịch chia theo tuần (`Thứ 2 → Chủ Nhật`) và từng giờ mở cửa (`07:00–08:00` đến `21:00–22:00`).
  2. **Nhân viên:** Chạm 1 lần vào ô trống (`+`) hoặc ô mới có 1 người (`+ Thêm (1/2)`) để đăng ký ngay, và có thể bấm xóa ca trực của chính bản thân mình nếu đổi lịch.
  3. **Admin (Nhung/Đức):** Bấm vào bất kỳ ô nào để mở hộp thoại chọn **Người trực 1** & **Người trực 2**, đổi người hoặc bấm **Xóa trống**.
  4. **Tính công:** Bảng **Tổng hợp giờ trực & tính công nhân sự** bên dưới tự động cộng tổng giờ tuần, tổng giờ tháng và `Tổng giờ tháng × Đơn giá/giờ`.

### 3.2. Cập nhật Giá Nguyên liệu, Công thức 3 Size & Giá Bán (`https://manage.cham.info.vn` → tab `Giá Cost`)
- **Sửa giá nhập nguyên liệu:** Vào tab con **Kho nguyên liệu** → sửa giá gói/lít/kg → toàn bộ giá cost 3 size S/M/L của 27 món tự tính lại ngay lập tức.
- **Sửa công thức 3 size của 1 món:** Bấm **Sửa** trên thẻ món → nhập định lượng riêng cho 3 cột **S · M · L** + chi phí ly/đá/ống hút từng size → Lưu.
- **Đổi giá bán:** Chỉnh trực tiếp giá S/M/L trên thẻ món và bấm **Lưu** → tự đồng bộ lên POS `menu.cham.info.vn`.

### 3.3. Bán hàng, Xuất VietQR & Báo Cáo Doanh Thu (`https://menu.cham.info.vn` & `https://manage.cham.info.vn`)
1. Nhân viên hoặc Admin đăng nhập bằng tài khoản của mình.
2. Chạm chọn món, size (**S / M / L**) & **Topping thêm** (`+5K` / `+7K`) → chọn thanh toán **Chuyển khoản VietQR** (tự tạo QR đúng số tiền đơn) hoặc **Tiền mặt** → bấm **Hoàn tất đơn** *(hệ thống tự ghi giờ nhập đơn `HH:mm` giờ Việt Nam)*.
3. Cuối ngày, Admin import **file PDF Báo cáo Kinh doanh GrabFood** trực tiếp trong tab **POS & Doanh Thu** (tự nhận diện ngày, chống trùng đơn `GF-xxx` và ghi nhận đúng số tiền thực nhận).

---

## 4. Thực Đơn & Bảng Giá Chính Thức (27 Món · 3 Size S / M / L)

> **Quy chuẩn ly:** Size **S = 360ml** · Size **M = 500ml** · Size **L = 700ml** · **BẮT BUỘC nắp bằng (flat lid)**.
> **Topping:** `+5K` (`Trân châu đen`, `Thạch nổ`, `Tép bưởi tươi`, `Foam bơ`) · **`+7K`** (`Phô mai tươi`, `Kem cheese`).
> **Quy chuẩn công thức & khóa định lượng (cập nhật 12/2026):**
> - **Tổng sữa tươi Size M ≤ 100ml** (`95–100ml`) · **Nước dừa Size M ≤ 100ml** · **Soda Size M ≤ 85ml**.
> - **Tổng thể tích các món trà Size M ≤ 180ml** (tính cả cốt trà + syrup + đường + mứt/cốt).
> - **Matcha Cold-Whisk sữa lạnh:** S `3.5g` · M `5g` · L `7g` bột Matcha (0ml nước lã cho 9 món Matcha sữa/kem).
> - **1 mẻ Kem nền đặc duy nhất** (`202ml` cốt: `100ml` Rich's + `50ml` Whip Savor + `35ml` sữa + `12g` Frappe + `2.5g` muối + `5g` đường) dùng chung cho Coffee Kem Muối & cả 7 món Matcha kem; **Xốt Ube tím & Syrup Đường Nâu** pha sẵn chai bóp; **Kem Biscoff** đánh máy 15s cùng `2g` Frappe chống lỏng.
> - **Sổ tay công thức đầy đủ 27 món:** [`docs/Cham-So-Tay-Cong-Thuc-Pha-Che-27-Mon.docx`](docs/Cham-So-Tay-Cong-Thuc-Pha-Che-27-Mon.docx) · [`docs/cong-thuc-pha-che-nhan-vien-IN-A4.pdf`](docs/cong-thuc-pha-che-nhan-vien-IN-A4.pdf).

| Nhóm món | Tên món | Size S (360ml) | Size M (500ml) | Size L (700ml) | Ghi chú |
|---|---|---:|---:|---:|---|
| **Chạm Cà Phê** *(Đắk Lắk)* | Coffee Đen Đá | 15K | 18K | 22K | |
| | Coffee Sữa Đá | 18K | 22K | 27K | **Signature** |
| | Bạc Xỉu | 20K | 25K | 30K | |
| | Coffee Kem Muối | 25K | 30K | 36K | Dùng chung kem nền đặc |
| **Chạm Trà Trái Cây** *(Tổng M ≤ 180ml)* | Trà đào | 25K | 30K | 36K | |
| | Trà bưởi | 25K | 30K | 36K | **Signature** |
| | Trà dâu | 25K | 30K | 36K | |
| | Trà nhãn | 25K | 32K | 38K | |
| | Trà vải hoa hồng | 25K | 32K | 38K | |
| **Chạm Matcha** *(100% Shizuoka · Cold-Whisk)* | Matcha latte | 29K | 35K | 45K | **Signature** |
| | Matcha latte chuối | 32K | 39K | 49K | |
| | Matcha Kem Cheese | 35K | 42K | 52K | Mới |
| | Strawberry Cream Matcha (Matcha Kem Dâu) | 36K | 44K | 54K | Mới |
| | Matcha Nước Dừa Kem Mây | 35K | 42K | 52K | Fusion |
| | Yuzu Matcha Cooler (Matcha Cam Nhật Soda) | 34K | 40K | 49K | Fusion |
| | Whipped Kinako Matcha (Matcha Kem Đậu Nành Rang) | 38K | 45K | 55K | Fusion |
| | Ube Matcha Latte (Matcha Khoai Mỡ Tím) | 36K | 44K | 54K | Fusion |
| | Biscoff Matcha Cream (Matcha Kem Biscoff) | 39K | 47K | 58K | Fusion |
| | Tiramisu Matcha (Matcha Kem Tiramisu) | 39K | 47K | 58K | Fusion |
| | Oreo Matcha (Matcha Kem Oreo) | 36K | 44K | 54K | Fusion |
| **Chạm Trà Sữa** | Hồng trà sữa | 25K | 30K | 36K | |
| | Trà sữa chuối | 25K | 30K | 36K | |
| **Chạm Sữa & Cacao** | Sữa chuối | 29K | 36K | 44K | |
| | Sữa tươi bơ | 29K | 35K | 42K | **Signature** |
| | Sữa tươi cacao | 29K | 35K | 42K | |
| | Sữa tươi oreo phô mai dằm | 32K | 38K | 45K | |
| | Cacao Mint Oreo | 32K | 38K | 45K | Mới |

---

## 5. Quy Chuẩn Thiết Kế & Bộ File Sẵn Gửi Xưởng In

### 5.1. Quy tắc Thương hiệu Bắt buộc (Designer & AI Agent PHẢI tuân thủ)
- **5 màu cố định:** Ocean Blue `#0B4F8A` · Matcha Mist `#DCE6C9` · Ink Black `#111315` · Pure White `#FFFFFF` · Sea Mist `#F5F7FA`.
- **Font chữ:**
  - **Toàn bộ ấn phẩm in ấn & social:** Bắt buộc dùng font độc quyền **`Cham Optima`** ([`assets/fonts/ChamOptima-Regular.ttf`](assets/fonts/ChamOptima-Regular.ttf) / `.woff`).
  - **Giao diện web:** `Be Vietnam Pro` + `IBM Plex Mono` (`tabular-nums`).
- **Logo:** Luôn dùng vector gốc trong [`assets/svg/`](assets/svg/) hoặc PNG trong suốt [`assets/png/`](assets/png/). Không tự gõ chữ `CHẠM` bằng font thường thay cho logo.
- **Ly nước:** Toàn bộ ly lạnh dùng **nắp bằng (flat lid)** — tuyệt đối không dùng nắp bán cầu (dome lid). Bộ ly tách nền sẵn logo nằm trong [`assets/menu-cups/`](assets/menu-cups/).

### 5.2. Danh sách File In Ấn Sẵn Sàng Gửi Xưởng (`assets/print/` & `assets/packaging/`)

| Ấn phẩm | Kích thước chuẩn | File nguồn chỉnh sửa | File sẵn gửi xưởng in |
|---|---|---|---|
| **Menu Quầy A3 (16 món S/M/L)** | `420 × 297 mm` ngang | [`docs/menu-visual-a3.html`](docs/menu-visual-a3.html) | [`assets/print/menu-visual-a3-PRINT.pdf`](assets/print/menu-visual-a3-PRINT.pdf) · [`.png`](assets/print/menu-visual-a3.png) |
| **Standee Mua 2 Tặng 1 (lớn)** | `80 × 200 cm` | [`docs/standee-mua2tang1-80x200cm.html`](docs/standee-mua2tang1-80x200cm.html) | [`assets/print/standee-mua2tang1-80x200cm-PRINT.pdf`](assets/print/standee-mua2tang1-80x200cm-PRINT.pdf) · [150 DPI `.png`](assets/print/standee-mua2tang1-80x200cm-150dpi.png) |
| **Standee Mua 2 Tặng 1 (vừa)** | `60 × 160 cm` | [`docs/standee-mua2tang1-60x160cm.html`](docs/standee-mua2tang1-60x160cm.html) | [`assets/print/standee-mua2tang1-60x160cm-PRINT.pdf`](assets/print/standee-mua2tang1-60x160cm-PRINT.pdf) · [150 DPI `.png`](assets/print/standee-mua2tang1-60x160cm-150dpi.png) |
| **Tờ rơi A5 2 mặt (KM + Menu)** | `148 × 210 mm` × 2 mặt | [`docs/flyer-mua2tang1-a5.html`](docs/flyer-mua2tang1-a5.html) | [`assets/print/flyer-mua2tang1-a5-2mat-PRINT.pdf`](assets/print/flyer-mua2tang1-a5-2mat-PRINT.pdf) |
| **Visit Card + Loyalty (QR Zalo)** | `90 × 54 mm` (+2mm bleed = `94×58`) | [`docs/visit-card-spec.html`](docs/visit-card-spec.html) | [`assets/print/visit-card-loyalty-94x58mm-2mat-PRINT.pdf`](assets/print/visit-card-loyalty-94x58mm-2mat-PRINT.pdf) |
| **Bạt đứng mặt tiền (PA A)** | `200 × 400 cm` (Hiflex mờ) | [`docs/signage-spec.html`](docs/signage-spec.html) | [`banner-vertical-200x400cm-ocean.svg`](assets/print/banner-vertical-200x400cm-ocean.svg) · [`.png`](assets/print/banner-vertical-200x400cm-ocean.png) |
| **Bảng hiệu phụ (PA A)** | `300 × 60 cm` (Matcha Mist) | [`docs/signage-spec.html`](docs/signage-spec.html) | [`sign-fascia-300x60cm-matcha.svg`](assets/print/sign-fascia-300x60cm-matcha.svg) · [`.png`](assets/print/sign-fascia-300x60cm-matcha.png) |
| **Bảng vẫy 2 mặt (Key Matcha MK4 & Cafe Đắk Lắk)** | `120 × 84 cm` ngang (Hộp đèn/Mica/Hiflex) | [`docs/bang-vay-120x84cm.html`](docs/bang-vay-120x84cm.html) | [`bang-vay-120x84cm-PRINT.pdf`](assets/print/bang-vay-120x84cm-PRINT.pdf) · [`.png`](assets/print/bang-vay-120x84cm.png) |
| **Decal quầy (có 5 ly nước)** | `156 × 86 cm` (PVC mờ) | [`docs/decal-counter-156x86cm.html`](docs/decal-counter-156x86cm.html) | [`decal-counter-156x86cm-ocean-PRINT.pdf`](assets/print/decal-counter-156x86cm-ocean-PRINT.pdf) · [`.png`](assets/print/decal-counter-156x86cm-ocean.png) |
| **Giấy lót chống tràn** | `130 × 130 mm` (35–40 gsm) | [`docs/cup-antispill-mockup.html`](docs/cup-antispill-mockup.html) | [`anti-spill-paper-ocean-band-130mm.svg`](assets/packaging/anti-spill-paper-ocean-band-130mm.svg) · [`matcha-mist.svg`](assets/packaging/anti-spill-paper-matcha-mist-130mm.svg) |

### 5.3. Cách chỉnh sửa & Xuất lại PDF In Ấn Chuẩn (Không lỗi màu hồng)
> **Lưu ý kỹ thuật cực kỳ quan trọng:** Chromium/Edge khi xuất PDF gặp CSS `radial-gradient()` sẽ sinh ra `/ShadingType 3` gây lỗi **ám màu hồng/tím (magenta)** khi xem trên Adobe/Edge hoặc RIP xưởng in. Do đó, nền blend của Standee & Tờ rơi đã được rasterize thành ảnh PNG phẳng (`assets/print/bg-blend-*.png`). **Không dùng `radial-gradient` trực tiếp trong file HTML in ấn.**

Sau khi chỉnh sửa nội dung trong `docs/*.html`, mở PowerShell tại thư mục gốc `d:\CHẠM` và chạy lệnh sau để xuất PDF mới + tự kiểm tra `ShadingType3=0`:

```powershell
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$prof = "$env:TEMP\cham_edge_print"
$html = "d:\CHẠM\docs\menu-visual-a3.html"          # Đổi tên file HTML cần xuất
$pdf  = "d:\CHẠM\assets\print\menu-visual-a3-PRINT.pdf"

$uri = ([System.Uri]$html).AbsoluteUri
Start-Process -FilePath $edge -Wait -NoNewWindow -ArgumentList @(
  "--headless=new","--disable-gpu","--no-sandbox",
  "--user-data-dir=`"$prof`"","--no-pdf-header-footer",
  "--print-to-pdf=`"$pdf`"","`"$uri`""
)

# Kiểm tra bắt buộc: ShadingType3 phải bằng 0
$text = [System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes($pdf))
$s3 = ([regex]::Matches($text, "/ShadingType\s+3")).Count
Write-Output "Xuat xong: $pdf | ShadingType3=$s3 (chuan = 0)"
```

---

## 6. Checklist Nghiệm Thu Trước Khi `git push origin main`

1. **Không có từ khóa cấm / thông tin cũ:**
   ```powershell
   Select-String -Path "web\index.html","docs\*.html","AGENTS.md","README.md" -Pattern "Cầu Đất|09xx xxx xxx|seed-"
   ```
2. **Đồng bộ API Cloudflare Functions (nếu có sửa `functions/api/`):**
   ```powershell
   Compare-Object (Get-Content functions\api\shifts.js) (Get-Content budget\functions\api\shifts.js)
   Compare-Object (Get-Content functions\api\transactions.js) (Get-Content budget\functions\api\transactions.js)
   Compare-Object (Get-Content functions\api\costing.js) (Get-Content budget\functions\api\costing.js)
   Compare-Object (Get-Content functions\api\staff.js) (Get-Content budget\functions\api\staff.js)
   ```
3. **Kiểm tra Responsive:** Test giao diện web trên cả **Mobile (`390×844`)** và **PC (`1280×820`)**.
4. **Commit & Push:**
   ```powershell
   git status --short
   git add <cac-file-da-sua>
   git commit -m "feat(scope): mo ta ngan gon"
   git push origin main
   ```

---

## 7. Tài Liệu Tham Chiếu Nhanh & Bộ Doc Xuất Bản

- **Bộ Tài Liệu Toàn Diện Quán (Word — gồm đủ Thương hiệu, Vận hành & 27 công thức):** [`docs/Cham-Bo-Tai-Lieu-Toan-Dien-Quan.docx`](docs/Cham-Bo-Tai-Lieu-Toan-Dien-Quan.docx)
- **Sổ Tay Công Thức Pha Chế 27 Món (Word & PDF in A4):** [`docs/Cham-So-Tay-Cong-Thuc-Pha-Che-27-Mon.docx`](docs/Cham-So-Tay-Cong-Thuc-Pha-Che-27-Mon.docx) · [`docs/cong-thuc-pha-che-nhan-vien-IN-A4.pdf`](docs/cong-thuc-pha-che-nhan-vien-IN-A4.pdf)
- Quy tắc bắt buộc cho AI Agent & Dev: [`AGENTS.md`](AGENTS.md)
- Quy trình vận hành chi tiết (SOP): [`docs/WORKFLOW.md`](docs/WORKFLOW.md)
- Lịch sử & các quyết định đã chốt/đã loại bỏ: [`CHANGELOG.md`](CHANGELOG.md)
- Brand Guidelines đầy đủ: [`docs/brand-guidelines.md`](docs/brand-guidelines.md)
- Hướng dẫn deploy từng tên miền: [`deploy-cloudflare-matbao.md`](docs/deploy-cloudflare-matbao.md) · [`deploy-budget-subdomain.md`](docs/deploy-budget-subdomain.md) · [`deploy-menu-subdomain.md`](docs/deploy-menu-subdomain.md)
