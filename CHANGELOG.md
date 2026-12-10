# CHANGELOG & Nhật ký Quyết định — Chạm Coffee & Tea

Tài liệu ghi lại toàn bộ **lịch sử phát triển** và **các quyết định đã chốt / đã loại bỏ** để bất kỳ ai tiếp nhận dự án đều hiểu rõ bối cảnh và không lặp lại các phương án đã bác bỏ.

---

## 1. Bảng Quyết định Quan trọng (Decision & Rejection Log)

| Hạng mục | Quyết định CHỐT (Phải theo) | Phương án ĐÃ LOẠI BỎ (Không làm lại) |
|---|---|---|
| **Logo chữ** | `CHẠM / COFFEE & TEA` — High-Fashion Modulated Sans, đuôi chữ micro-rounded, dấu chấm tròn Ocean Blue dưới `Ạ` | Font stock đơn giản; Stencil kiến trúc có khe hở |
| **Biểu tượng phụ** | Icon **`C.`** | Các biểu tượng phức tạp / hình ly cà phê / lá trà sáo mòn |
| **Bảng màu** | 5 màu chuẩn: `#0B4F8A`, `#DCE6C9`, `#111315`, `#FFFFFF`, `#F5F7FA` | Tông nâu/be cà phê truyền thống đại trà |
| **Nguồn cà phê & Matcha** | Cà phê thủ công **Đắk Lắk** (Tây Nguyên) + **`100% Matcha Uji nguyên chất — Không pha trộn matcha khác`** | ❌ **Cầu Đất** *(đã xóa sạch toàn bộ)*; matcha pha trộn |
| **Font & Ly nước in ấn** | Toàn bộ ấn phẩm in dùng font độc quyền **`Cham Optima`**; toàn bộ ly lạnh dùng **nắp bằng (flat lid)** trong `assets/menu-cups/` | ❌ Font thường thay cho logo `CHẠM`; ly nắp bán cầu (dome lid) |
| **Thực đơn & 3 Size** | **16 món chính thức × 3 Size `S (360ml) / M (500ml) / L (700ml)`** (thay Coffee Kem Muối bằng **Bạc Xỉu**), Topping `+5K` & Phô mai tươi `+7K` | ❌ Món **Coffee Kem Muối** *(đã loại bỏ)* |
| **Tên miền Quản trị** | Duy nhất **`https://manage.cham.info.vn`** (Pages project `cham-budget`, build output `budget`) | ❌ Tên miền cũ **`budget.cham.info.vn`** *(đã xóa hoàn toàn trên Cloudflare)* |
| **Phân quyền & Ca trực** | Admin (`nhung`/`duc`) tạo tài khoản nhân viên dùng chung cho `manage` & `menu`; **1 khung giờ đăng ký tối đa 2 nhân sự**, nhân viên bấm 1 chạm (không popup confirm), chỉ Admin được sửa/xóa | ❌ Chỉ 1 nhân sự/khung giờ; popup `confirm()` rườm rà |
| **Xuất PDF In Ấn** | Dùng nền ảnh PNG phẳng (`bg-blend-*.png`) + kiểm tra **`ShadingType3=0`** trước khi xuất PDF | ❌ CSS `radial-gradient()` trực tiếp gây lỗi ám màu hồng/tím (magenta) khi xem PDF/RIP |
| **Tagline** | Chính: **`Sống là Chạm.`** · Mở rộng 1 & 2 trong `AGENTS.md` | Các slogan dài dòng, không gắn từ "Chạm" |
| **Digital Kit Banner** | Thuần thương hiệu tối giản (chữ + màu thương hiệu) | ❌ Banner ghép nhiều ly nước rối mắt |
| **Bảng hiệu mặt tiền** | **Chốt Phương án A**: Bạt đứng Hiflex mờ `200×400 cm` nền Ocean Blue `#0B4F8A` (`C.` + `SỐNG LÀ CHẠM.`) kéo sát mép bồn chậu cây; bảng phụ `300×60 cm` nền Matcha Mist `#DCE6C9` (`CHẠM / COFFEE & TEA`); decal quầy `156×86 cm` nền Ocean Blue `#0B4F8A` | ❌ Lặp lại chữ `CHẠM` trên nhiều bảng; khung sắt/alu nặng cho bảng lớn; màu thử nghiệm Aqua Splash 2027 (đã loại) |
| **Sổ Quỹ — Dữ liệu khởi tạo** | Bắt đầu sạch tại **`0 ₫`**, không có dữ liệu mẫu | ❌ Seed/sample data giả định trong `localStorage` |
| **Sổ Quỹ — Đồng bộ** | Cloudflare D1 qua `/functions/api/transactions.js` ở **root repo** + `cache: "no-store"` + nút Refresh | ❌ Chỉ lưu `localStorage` cục bộ hoặc đặt Function sai thư mục khiến mỗi điện thoại thấy dữ liệu khác nhau |
| **Sổ Quỹ — Giao diện** | Responsive 2 chế độ: **Mobile-first** (app tài chính + bottom dock + bottom sheet) & **Desktop dashboard** (topbar CTA + lưới 2 cột + modal) | ❌ Bảng HTML chỉ dành cho desktop hoặc chỉ ép 1 cột hẹp trên màn hình máy tính |

---

## 2. Lịch sử Phát triển Chi tiết (Chronological History)

### Giai đoạn 5 — Hoàn thiện Vận hành Thực tế (`manage.cham.info.vn`), 16 Món × 3 Size S/M/L, Nhân Sự & Ca Trực 2 Người/Giờ, Key `100% Matcha Uji` & Trọn Bộ Ấn Phẩm In Ấn (`12/2026`)
- **`0b4d0901`** *(Key truyền thông Matcha)*: Khóa key **`100% Matcha Uji nguyên chất — Không pha trộn matcha khác`** xuyên suốt `AGENTS.md`, `docs/brand-guidelines.md`, `web/index.html`, Menu A3, Tờ rơi A5 2 mặt, Standee 80×200 & 60×160 và xuất lại toàn bộ PDF/PNG in ấn (`ShadingType3=0`).
- **`9d3547eb`** *(Ca trực 2 nhân sự/khung giờ & Responsive Polish)*: Nâng cấp API `/api/shifts` (tự động migrate D1 sang `UNIQUE(shift_date, shift_hour, username)`, tối đa 2 nhân sự/giờ) + Modal Admin chọn 2 người trực + thanh 4 tab 1 hàng ngang trên PC + ghim cột giờ bên trái trên Mobile.
- **`dc16746e`** *(Xóa `budget.cham.info.vn` & Đồng bộ trọn bộ ấn phẩm 16 món S/M/L)*: Gỡ bỏ hoàn toàn custom domain & DNS `budget.cham.info.vn` trên Cloudflare (giữ duy nhất `manage.cham.info.vn`); đồng bộ Menu A3, Standee 80×200, Standee 60×160, Tờ rơi A5 2 mặt sang 16 món × 3 size S/M/L (thay Coffee Kem Muối bằng Bạc Xỉu, thêm Phô mai tươi `+7K`, địa chỉ `31 Nguyễn Văn Cừ, P. Chợ Quán, Quận 5`, QR Zalo `0777 447 110`).
- **`434459d4` · `62c68db9`** *(Công thức 3 Size S/M/L, Quản lý Nhân Sự & Lịch Trực Tuần)*: Nâng cấp `manage.cham.info.vn` cho phép nhập công thức nguyên liệu riêng 3 size S/M/L; thêm tab **Nhân Sự** (`/api/staff`) và tab **Lịch Trực & Tính Công** (`/api/shifts`) dùng chung tài khoản nhân viên cho cả `manage.cham.info.vn` & `menu.cham.info.vn`; tối ưu đăng ký ca 1 chạm không popup.
- *(Excel 3 Size S/M/L & Bộ ly nắp bằng tách nền)*: Hoàn thiện file [`docs/Cham-Menu-Gia-Cong-Thuc-S-M-L.xlsx`](docs/Cham-Menu-Gia-Cong-Thuc-S-M-L.xlsx) tối ưu giá vốn nguyên liệu giá sỉ, bộ ly nắp bằng tách nền chuẩn logo trong `assets/menu-cups/`, Visit Card Loyalty QR Zalo (`visit-card-loyalty-94x58mm-2mat-PRINT.pdf`) và xử lý triệt để lỗi màu hồng PDF (`ShadingType3=0`).

### Giai đoạn 4 — App Sổ Quỹ Nội Bộ `budget.cham.info.vn`, Web POS `menu.cham.info.vn`, Menu Ảnh A3 (17 Món), Hồ sơ In Bảng hiệu (PA A), Bộ Font `Cham Optima`, Visit Card & Cập nhật Thông tin Chính thức
- ***(Menu Ảnh A3 Ngang `420×297 mm` — 17 Món Chính Thức & 17 Ảnh Ly Tách Nền)***: Thiết kế hoàn chỉnh bản Menu ảnh trực quan khổ A3 ngang (`docs/menu-visual-a3.html`, cho phép bấm sửa giá trực tiếp & xuất PDF A3 + ảnh in độ phân giải cao `assets/print/menu-visual-a3.png` `3360×2376 px`) dùng **font độc quyền `Cham Optima`**, 5 màu thương hiệu chuẩn, mã QR Google Maps thật và bộ **17 ảnh ly tách nền PNG trong suốt góc chính diện** (`assets/menu-cups/*.png`) cho đủ 5 nhóm món (**Chạm Cà Phê:** Coffee Đen Đá 18K, Coffee Sữa Đá 20K, Bạc Xỉu 22K, Coffee Kem Muối 25K · **Chạm Trà Trái Cây:** 5 món đồng giá 28K · **Chạm Matcha:** 2 món 45K · **Chạm Trà Sữa:** 2 món 30K · **Chạm Sữa & Cacao:** 4 món 32K).
- ***(Web POS Order, VietQR & Lợi nhuận `menu.cham.info.vn`)***: Xây dựng hoàn chỉnh hệ thống POS (`menu/index.html` + `functions/api/pos/*` đồng bộ sang `menu/functions/api/pos/*`) dùng chung D1 `DB` với Sổ Quỹ: đăng nhập phân quyền 2 cấp (`nhung`/`duc` Admin & `nhanvien` chỉ Order/QR), chọn món từ menu tự cộng tiền & gen mã VietQR động đúng số tiền tại quầy, tự động trừ Cost nguyên liệu để tính Lợi nhuận ngày & liên thông Tổng dòng tiền Sổ Quỹ, kèm hướng dẫn deploy `docs/deploy-menu-subdomain.md`.
- **`55566a24`** *(App Sổ Quỹ — Tính năng Giá Cost Món & Kho Nguyên Liệu)*: Bổ sung tab **`Giá Cost Món`** vào `budget/index.html` kèm API đồng bộ Cloudflare D1 `/api/costing` (`functions/api/costing.js` + `budget/functions/api/costing.js` + `budget/schema.sql`), nạp sẵn toàn bộ 38 nguyên liệu/bán thành phẩm & 13 công thức món từ Google Sheet của quán, cho phép thêm/sửa món theo công thức nguyên liệu, cộng **Chi phí khác (nhân công, điện, nước...)**, tự tính Tổng Cost / % Cost / Lãi gộp và xuất CSV.
- ***(Cập nhật link Google Maps chính thức mới)***: Cập nhật đồng bộ link Google Maps mới **`https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9`** trên `web/index.html`, `AGENTS.md`, `README.md`, toàn bộ tài liệu `docs/` và **xuất lại mã QR mới trên cả 2 mặt sau Visit Card** (`assets/print/visit-card-back-info-94x58mm.*`, `visit-card-back-loyalty-94x58mm.*`).
- **`2490bfb5`** *(Visit Card & Thẻ Tích Điểm `90×54 mm`)*: Thiết kế và xuất bộ 3 file chuẩn in ấn `94×58 mm` (gồm bleed `2 mm`, 300 DPI, mã QR Google Maps vector thật `≥ 18.5×18.5 mm`) gồm Mặt trước Ocean Blue + 2 tùy chọn Mặt sau (Danh thiếp chuẩn & Thẻ Tích Điểm 6 ô `C.`) trong `assets/print/` và hồ sơ `docs/visit-card-spec.html`.
- **`e3cceb94`** *(Bộ font thương hiệu riêng `Cham Optima`)*: Xây dựng bộ font **`Cham Optima`** (`assets/fonts/ChamOptima-Regular.ttf`, `.woff`, giấy phép `OFL.txt`) trên nền cấu trúc Optima chuẩn foundry (SIL OFL 1.1, 2.438 glyph, đầy đủ HOA/thường/số/kerning/tiếng Việt) kết hợp cấy trực tiếp 4 đường vector gốc **`C, H, A, M`** từ logo `CHẠM` đúng tỷ lệ Cap Height, kèm trang đối chiếu & gõ thử `docs/cham-optima-specimen.html`.
- **`3aaf4129`** *(Hồ sơ in ấn bảng hiệu & decal quầy PA A)*: Xuất trọn bộ 3 file thiết kế gốc tỷ lệ 1:1 (`.svg` + `.png` độ phân giải cao) trong `assets/print/` cho **Bạt đứng `200×400 cm`** (Ocean Blue, bạt Hiflex mờ sát bồn cây), **Bảng phụ `300×60 cm`** (Matcha Mist, logo `CHẠM / COFFEE & TEA`), và **Decal quầy `156×86 cm`** (Ocean Blue), kèm hồ sơ kỹ thuật `docs/signage-spec.html` và 2 ảnh mockup ban ngày chốt (`mockups/mockup-storefront-day-pa-a.jpg`, `mockups/mockup-counter-decal-pa-a.jpg`).
- **`c2139a11`** *(Cập nhật liên hệ chính thức)*: Cập nhật link Google Maps mới **`https://maps.app.goo.gl/YosGfyzdZkzPy4S47`** và Hotline/Zalo chính thức **`0777 447 110`** trên `web/index.html` (JSON-LD, Hero, Ghé Quán, Footer, Modal Đặt hàng), `docs/brand-guidelines.md`, `docs/website-plan.md`, `docs/website-preview.html`.
- **`3de6082d`** *(Responsive Desktop + Mobile cho Sổ Quỹ)*: Giữ trọn giao diện mobile-first dưới `900px` đồng thời bổ sung bố cục Dashboard máy tính (`>= 900px`, khung `1120px`, nút CTA ở topbar, lưới 2 cột, Modal căn giữa).
- **`59addc4c`** *(Chau chuốt Mobile-first cho Sổ Quỹ)*: Thiết kế lại `budget/index.html` theo phong cách app tài chính mobile — thẻ ví Ocean Blue, 2 thẻ Nhung & Đức, 4 nút lọc thời gian xếp gọn 1 hàng trên màn hình `390px`, danh sách giao dịch dạng thẻ, thanh thao tác nổi dưới đáy và Bottom Sheet có chip cộng tiền nhanh (`+50K` → `+5Tr`).
- **`9217fd7b`** *(Sửa lỗi đồng bộ đa thiết bị & xóa data mẫu)*: Đưa Pages Function lên đúng đường dẫn gốc repo `/functions/api/transactions.js` để Cloudflare Pages tự nhận binding D1 `DB`; thêm `cache: "no-store"` và nút Refresh; xóa toàn bộ dữ liệu mẫu (`seed-*`) để sổ quỹ bắt đầu sạch ở `0 ₫`.
- **`d0dd9529`** *(Khởi tạo Chạm Budget)*: Xây dựng web quản lý ngân sách cho `https://budget.cham.info.vn` với đầy đủ chức năng ghi chi tiêu (6 mục chi, 2 người Nhung/Đức), nạp quỹ chung, dashboard lọc theo tuần/tháng/ngày tự chọn, xuất CSV, schema D1 (`budget/schema.sql`) và tài liệu deploy (`docs/deploy-budget-subdomain.md`).

### Giai đoạn 3 — Website Chính `cham.info.vn`, Bảng hiệu & Quy chuẩn In ấn Khai trương
- **`8adf716d`** *(Quy chuẩn In ấn Khai trương)*: Bổ sung Mục 6.4 vào `docs/brand-guidelines.md` gồm đầy đủ thông số kích thước, bleed, giấy in, mã QR và checklist CMYK cho **Standee**, **Tờ rơi A5** và **Visit Card**.
- **`c1b05217`** *(Gắn Google Maps)*: Gắn link Google Maps xuyên suốt `web/index.html` (sau đó được cập nhật sang link mới tại commit `c2139a11`).
- **`5466bf23`** *(Mockup Bảng hiệu Đêm)*: Hoàn thiện 2 phương án mockup bảng hiệu mặt tiền thực tế ban đêm (`mockup-storefront-night-ocean-c.jpg`, `mockup-storefront-night-matcha-c.jpg`) đúng yêu cầu 1 logo `CHẠM` + biển `C.` kéo sát tới cây.
- **`5370347d` · `3667470f` · `967534f1`** *(Tagline & Nguồn gốc Đắk Lắk)*: Chốt Tagline chính **`Sống là Chạm.`** cùng 2 bản mở rộng và chuẩn hóa 100% nguồn gốc cà phê sang **Đắk Lắk** (loại bỏ hoàn toàn "Cầu Đất").
- **`62e4f398` · `ebd87c7b`** *(Website Production `cham.info.vn`)*: Dựng bộ web production trong `web/` kèm SEO (`canonical`, Open Graph, `robots.txt`, `sitemap.xml`, `_headers`, JSON-LD) và hướng dẫn deploy Cloudflare Pages + tên miền Mắt Bão (`docs/deploy-cloudflare-matbao.md`).

### Giai đoạn 2 — Bao bì, Hệ thống Menu & Digital Kit
- **`f85dcfec`** *(Digital Kit Thuần Thương Hiệu)*: Xuất 4 banner chuẩn kích thước trong `assets/digital/` (`Facebook Cover`, `Google Maps`, `GrabFood`, `ShopeeFood`) theo phong cách tối giản thuần thương hiệu.
- **`6338a300`** *(Hệ thống Menu)*: Thiết kế Khung Menu Quầy A3 ngang và Menu Cầm Tay A5 đứng (`docs/menu-system.html`, `mockups/menu-system.png`).
- **`2a1d6695`** *(Bao bì Ly PP Mờ & Giấy Chống Tràn)*: Xuất file in `130×130 mm` 300 DPI + SVG cho giấy lót chống tràn 2 phiên bản (`Ocean Band` và `Matcha Mist`) trong `assets/packaging/` và mockup `mockup-frosted-cup-antispill.png`.
- **`368955a5`** *(Sửa Mockup Ly Đá)*: Bổ sung đầy đủ dòng descriptor `COFFEE & TEA` trên mockup ly nhựa trong (`mockups/mockup-iced-cups.jpg`).

### Giai đoạn 1 — Khởi tạo & Hoàn thiện Hệ thống Nhận diện Thương hiệu
- **`022d30e8`** *(Xuất trọn bộ 21 SVG + 21 PNG + Web Icons & Dọn sạch Repo)*: Xuất toàn bộ logo vector 100% outlined paths (`primary/`, `wordmark/`, `horizontal/`, `icon/`), PNG nền trong suốt độ phân giải cao, bộ favicon/app icons (`assets/web-icons/`) và dọn bỏ toàn bộ các thư mục mẫu không liên quan khỏi repo.
- **`8573f94d` · `1a57b623` · `d3d640ff` · `f207d3f2`** *(Thiết kế & Chốt Concept Logo)*: Hoàn thiện quy chuẩn logo **High-Fashion Modulated Sans**, hệ màu **Ocean Blue + Matcha Mist**, và bảng concept 7 mục (`docs/concept-sheet.html`, `docs/concept-sheet.png`, `docs/brand-guidelines.md`).
