# Tài liệu Định hướng Nội dung & UI/UX Website — Chạm Coffee & Tea

> **Trạng thái:** Bản đặc tả Nội dung, Kiến trúc Thông tin & Design System (`Doc Only` — chưa viết code).  
> **Phương pháp luận:** Xây dựng dựa trên hệ thống thiết kế thông minh của **`ui-ux-pro-max-skill`** (`Minimalism & Swiss Style` + `Storytelling-Driven` + `Design Dials: Variance 3 · Motion 3 · Density 2`), đồng bộ 100% với **[Brand Guidelines](./brand-guidelines.md)** đã khóa của **Chạm Coffee & Tea**.

---

## 1. Mục tiêu Website & Chân dung Người dùng

### 1.1. Mục tiêu cốt lõi (3 nhiệm vụ chính)
Website của **Chạm Coffee & Tea** không phải trang thương mại điện tử cồng kềnh, mà là một **Digital Flagship tối giản (Boutique Brand Website)** phục vụ 3 mục tiêu chuyển đổi trực tiếp:
1. **Tạo ấn tượng thương hiệu tức thì (< 3 giây):** Truyền tải ngay gu thẩm mỹ tối giản tinh tế và câu chuyện **Cà phê thủ công Tây Nguyên × Matcha Nhật Bản**.
2. **Xem Menu nhanh & Gọi món mượt:** Khách có thể lướt menu theo nhóm (*Cà Phê Thủ Công · Matcha Nhật Bản · Trà & Signature*) trong 1 chạm và nhấn đặt giao hàng ngay qua **GrabFood / ShopeeFood / BeFood**.
3. **Dẫn khách tới quán không ma sát:** Hiển thị rõ **Giờ mở cửa (`07:00 – 22:00`)**, **Địa chỉ**, và nút **Chỉ đường Google Maps** ngay từ những khu vực đầu tiên (khắc phục lỗi phổ biến nhất của website F&B theo `ui-ux-pro-max`: *Hidden hours*).

### 1.2. Đối tượng & Ngữ cảnh truy cập
- **Đối tượng:** 20–38 tuổi (dân văn phòng, giới sáng tạo, người yêu cà phê thủ công & matcha chất lượng cao).
- **Thiết bị chính:** **80% Mobile (375–430 px)** (quét QR trên ly/menu/namecard, bấm từ link bio Instagram/TikTok/Facebook hoặc tìm trên Google Maps); **20% Desktop (1024–1440 px)**.

---

## 2. Design System — UI/UX Pro Max × Nhận diện Chạm

### 2.1. Thông số Design Dials (`ui-ux-pro-max`)
| Thông số | Mức chọn | Ý nghĩa thiết kế |
|---|---|---|
| **Style** | **Minimalism & Swiss Style** | Lưới rõ ràng, đường kẻ mảnh `1 px`, tương phản chữ sạch, không hiệu ứng thừa. |
| **Pattern** | **Storytelling-Driven Minimalist** | Dẫn dắt theo chương màu sắc (*Pure White → Matcha Mist → Sea Mist → Ocean Blue*), đọc trọn vẹn kể cả khi tắt hiệu ứng chuyển động. |
| **Variance** | **3 / 10 (Tối giản cân đối)** | Bố cục có kỷ luật, nhịp điệu đều đặn, tạo cảm giác tĩnh tại kiểu Nhật–Bắc Âu. |
| **Motion** | **3 / 10 (Tinh tế — Subtle)** | Chỉ dùng hiệu ứng hiện nhẹ khi cuộn (*Scroll Reveal*: `opacity 0→1`, `y: 12px`, `300–400ms`, `ease-out`); hover mượt `200ms`; **tôn trọng `prefers-reduced-motion`**. |
| **Density** | **2 / 10 (Khoáng đạt — Spacious)** | Khoảng thở lớn (`24–96 px` giữa các khối) để chữ và ảnh đồ uống có không gian "thở". |

### 2.2. Bảng màu Semantic Token *(Khóa theo Brand Guidelines — không dùng nâu đại trà)*
| Token | Giá trị HEX | Vai trò trên Website | Tương phản chuẩn |
|---|---|---|---|
| `--color-background` | `#FFFFFF` (*Pure White*) | Nền chính toàn trang, thẻ nội dung | Chuẩn nền sáng |
| `--color-surface-muted` | `#F5F7FA` (*Sea Mist*) | Nền khối phụ, thanh thông số, thẻ sản phẩm | Tách lớp dịu mắt |
| `--color-surface-matcha` | `#DCE6C9` (*Matcha Mist*) | Nền chương **Matcha Nhật Bản** & khu vực điểm nhấn | Tương phản ~6.7:1 với `#0B4F8A` |
| `--color-primary` | `#0B4F8A` (*Chạm Ocean Blue*) | Nút CTA chính, tiêu đề mục, điểm chấm Signature `●`, link active | > 8:1 trên `#FFFFFF` (AAA) |
| `--color-foreground` | `#111315` (*Ink Black*) | Tiêu đề lớn, tên món, nội dung chính | > 18:1 trên `#FFFFFF` (AAA) |
| `--color-muted-text` | `#667384` | Mô tả phụ, *tasting notes*, chú thích | ≥ 4.8:1 trên `#FFFFFF` (AA) |
| `--color-border` | `#E5EBF1` | Đường kẻ chia lưới `1 px` kiểu Swiss | Sạch, không cần đổ bóng nặng |

### 2.3. Hệ thống Typography (Hỗ trợ 100% tiếng Việt · SIL OFL)
- **Tiêu đề & Nội dung (`--font-sans`):** **Be Vietnam Pro**
  - *Hero H1:* `40–56 px` (Desktop) / `30–36 px` (Mobile), SemiBold (`600`), tracking `-0.02em`, line-height `1.15`.
  - *Section H2:* `28–34 px` (Desktop) / `22–26 px` (Mobile), SemiBold (`600`).
  - *Body:* `15–16 px`, Regular (`400`), line-height `1.6`, giới hạn độ rộng dòng đọc `55–68 ký tự`.
- **Giá, Xuất xứ, Giờ mở cửa & Nhãn kỹ thuật (`--font-mono`):** **IBM Plex Mono**
  - *Eyebrow / Label:* `11–12 px`, Medium (`500`), in hoa, tracking `+0.16em`.
  - *Giá món:* `14–15 px`, SemiBold (`600`), dùng `tabular-nums` để cột giá thẳng hàng tuyệt đối.
- **Biểu tượng (Icons):** **Tuyệt đối không dùng Emoji làm icon UI**. Chỉ sử dụng bộ icon đường nét mảnh `1.5 px` (**Lucide Icons**) đồng điệu với tinh thần tối giản.

---

## 3. Kiến trúc Trang (Sitemap) & Luồng Điều hướng

Với mô hình quán cà phê & trà thủ công giai đoạn khai trương, cấu trúc tối ưu nhất là **1 Trang Chủ Dạng Kể Chuyện (Single-Page Editorial Hub)** kèm **Menu tương tác trực tiếp** *(không chia quá nhiều trang con rỗng nội dung; có thể mở rộng thêm trang `/story` hoặc `/beans` sau khi bán lẻ hạt đóng gói)*:

### Thanh điều hướng (Sticky Header — Cao `64–72 px`)
- **Trái:** Logo [`CHẠM`](../assets/svg/wordmark/cham-wordmark-signature.svg) (bấm về đầu trang).
- **Giữa (Desktop):** 4 mục gọn gàng — `Câu chuyện` · `Menu` · `Không gian` · `Ghé quán`.
- **Phải:**
  - Nhãn trạng thái nhỏ dạng mono: `● 07:00 – 22:00` *(hiển thị rõ giờ mở cửa ngay trên header)*.
  - 1 nút CTA gọn màu **Ocean Blue `#0B4F8A`**: **`Đặt giao hàng`** *(mở nhanh popup chọn GrabFood / ShopeeFood / BeFood)*.
- **Mobile:** Logo bên trái + nút `Menu` (drawer trượt mượt) & nút nhanh `Đặt món` bên phải (vùng bấm tối thiểu `44 × 44 px`).

---

## 4. Đặc tả Nội dung Chi tiết Từng Khu vực (Section-by-Section Copy & Wireframe)

### Section 1 — Hero Banner *(Nền Pure White `#FFFFFF`)*
- **Mục tiêu:** Khách hiểu ngay quán bán gì, gu gì và hành động tiếp theo trong 3 giây đầu tiên.
- **Bố cục (2 cột cân đối trên Desktop · Xếp dọc thoáng trên Mobile):**
  - **Cột trái (Nội dung):**
    - *Eyebrow (Mono):* `TÂY NGUYÊN CRAFT COFFEE · UJI JAPANESE MATCHA`
    - *Headline (H1):* **Sống là Chạm — Chạm vị đậm, chậm nhịp yên.**
    - *Subheadline:* Hạt rang thủ công từ vùng đất đỏ Đắk Lắk, kết hợp bột Matcha Uji đánh tay mỗi ly — pha mới khi bạn gọi, giữ trọn vị nguyên bản.
    - *Cụm 2 nút CTA:*
      - Nút chính (`#0B4F8A` chữ trắng): **`Xem Menu`** *(cuộn mượt xuống Section 4)*
      - Nút phụ (viền mảnh `#111315`): **`Chỉ đường Google Maps`** *(mở thẳng bản đồ quán)*
    - *Thanh thông tin nhanh (Mono):* `Mở cửa hàng ngày 07:00 – 22:00  ·  Tại quán & Mang đi`
  - **Cột phải (Thị giác):** Ảnh chụp ánh sáng tự nhiên của **2 ly signature (Cà phê thủ công Tây Nguyên & Matcha Latte)** trên nền đá sáng tối giản *(dùng chuẩn art direction từ [`mockup-iced-cups.jpg`](../mockups/mockup-iced-cups.jpg))*.

---

### Section 2 — Triết lý "Chạm" & Hai Dòng Nguyên liệu *(Nền Sea Mist `#F5F7FA`)*
- **Mục tiêu:** Kể câu chuyện thương hiệu ngắn gọn, có chiều sâu thủ công (không viết dài lê thê).
- **Bố cục:** 1 câu dẫn ngắn ở trên + **2 thẻ thông số nguyên liệu (Spec Cards)** đặt song song:
  - *Eyebrow:* `01 · CÂU CHUYỆN NGUYÊN BẢN`
  - *Tiêu đề (H2):* **Tối giản mọi thứ thừa thãi, chỉ giữ lại hương vị chạm tới cảm xúc.**
  - **Card A — Cà Phê Thủ Công Tây Nguyên:**
    - *Tag Mono:* `ORIGIN: ĐẮK LẮK · TÂY NGUYÊN`
    - *Nội dung:* Chọn lọc từ những mẻ rang nhỏ (*small-batch*) Fine Robusta và Arabica Tây Nguyên — giữ độ đậm đà quen thuộc của phin Việt nhưng sạch vị, hậu ngọt dịu và thơm nốt cacao, hạt dẻ.
  - **Card B — Matcha Nhật Bản Thượng Hạng:**
    - *Tag Mono:* `ORIGIN: UJI, KYOTO · FIRST HARVEST`
    - *Nội dung:* Bột matcha thu hoạch vụ xuân đánh tay trực tiếp bằng chổi Chasen cho từng đơn — sắc xanh ngọc tự nhiên, vị *umami* sâu, béo thanh và không chát gắt.

---

### Section 3 — Bộ Sưu Tập Signature *(Nền Matcha Mist `#DCE6C9` — Điểm nhấn thị giác của trang)*
- **Mục tiêu:** Trình diễn **3–4 món đinh (Best-sellers)** khiến khách nhìn là muốn thử ngay.
- **Bố cục:** Lưới **3 cột** (hoặc 4 thẻ ngang trượt mượt trên Mobile), mỗi thẻ gồm: ảnh chụp sạch cùng 1 ánh sáng + chấm tròn `●` + tên món + 1 dòng *tasting note* + giá dạng mono:
  1. **Matcha Oat Latte** — `65K` · *Matcha Uji đánh lạnh cùng sữa yến mạch Oatside, béo mịn thanh nhẹ.*
  2. **Cold Brew Nguyên Bản** — `55K` · *Ủ lạnh 18 giờ từ hạt tuyển chọn Đắk Lắk, hương cam vàng và trà đen.*
  3. **Bạc Xỉu Chạm** — `45K` · *Tỷ lệ sữa tươi – sữa đặc – cốt phin đậm cân bằng riêng của Chạm.*
  4. **Usucha (Matcha Đánh Tay)** — `58K` · *Matcha nguyên bản đánh chổi Chasen, hậu ngọt umami sâu.*
- **Mini CTA cuối chương:** Nút text gọn có mũi tên mảnh → `Khám phá toàn bộ thực đơn ↓`

---

### Section 4 — Thực Đơn Tương Tác (Interactive Menu) *(Nền Pure White `#FFFFFF`)*
- **Mục tiêu:** Khách tra cứu toàn bộ món & giá rõ ràng như cầm menu giấy trên tay.
- **Bố cục:**
  - **Thanh lọc danh mục (Filter Tabs):** `Tất cả` · `Cà Phê Thủ Công` · `Matcha Nhật Bản` · `Trà & Signature` *(mỗi tab tối thiểu cao `40–44 px`, khoảng cách giữa các tab `≥ 8 px` cho mobile touch)*.
  - **Danh sách món 2 cột (Desktop) / 1 cột (Mobile):**
    - Đồng bộ hoàn toàn với **[Khung Menu Quầy & Cầm Tay](./menu-system.html)**: tên món (kèm dấu `●` Ocean Blue cho Signature), dòng mô tả hương vị ngắn bên dưới, và cột giá mono (`35K – 65K`) căn phải thẳng hàng.
  - **Khối Tùy chỉnh gọn (Customize Strip):** `Đổi sữa yến mạch Oatside (+12K) · Thêm shot Espresso/Matcha (+15K) · Tùy chọn đường 0% / 30% / 50% / 100%`.

---

### Section 5 — Trải Nghiệm Mang Đi & Không Gian Quán *(Nền Sea Mist `#F5F7FA`)*
- **Mục tiêu:** Xây dựng niềm tin về sự chỉn chu trong từng chi tiết nhỏ (từ ly chống tràn giao hàng tới góc ngồi tại quán).
- **Bố cục Bento tối giản (3 ảnh + 3 thông điệp ngắn):**
  1. **Đóng gói chống tràn chuẩn mực:** Ly PP mờ 500 ml + nắp uống trực tiếp + giấy lót chống tràn in logo `CHẠM` — giao đi xa vẫn nguyên tầng đẹp mắt *(dùng ảnh [`mockup-hot-cup-bag.jpg`](../mockups/mockup-hot-cup-bag.jpg) và [`mockup-frosted-cup-antispill.png`](../mockups/mockup-frosted-cup-antispill.png))*.
  2. **Không gian tĩnh tại:** Thiết kế tối giản ánh sáng tự nhiên — đủ yên tĩnh để làm việc, đủ ấm cúng để trò chuyện chậm rãi.
  3. **Pha mới từng ly:** Không pha sẵn hàng loạt; mỗi ly cà phê hay matcha đều được chiết xuất và đánh tay ngay khi nhận đơn.

---

### Section 6 — Ghé Quán & Đặt Giao Hàng (Closing CTA) *(Nền Chạm Ocean Blue `#0B4F8A` — Chữ Trắng)*
- **Mục tiêu:** Chốt chuyển đổi cuối trang (đi tới quán hoặc đặt app giao đồ ăn ngay).
- **Bố cục 2 cột:**
  - **Cột trái — Thông tin ghé quán:**
    - *Eyebrow (Matcha Mist `#DCE6C9`):* `VISIT CHẠM COFFEE & TEA`
    - *Tiêu đề:* **Ghé Chạm thưởng thức một ly cà phê hay matcha vừa pha.**
    - **Địa chỉ (Google Maps):** `https://maps.app.goo.gl/hjyUwo9rfRnxtBXU9`
    - **Giờ mở cửa:** `Thứ 2 – Chủ Nhật · 07:00 – 22:00`
    - **Hotline / Zalo:** `0777 447 110` (`https://zalo.me/0777447110`)
    - *Nút hành động:* **`Mở Google Maps`** · **`Đặt GrabFood`** · **`Đặt ShopeeFood`**
  - **Cột phải:** Khung nhúng bản đồ Google Maps (hoặc ảnh mặt tiền thực tế của quán sau khi gắn bảng hiệu để khách đi tới nhận ra ngay!).

---

### Footer *(Nền Ink Black `#111315` — Gọn 1 tầng)*
- Logo [`CHẠM / COFFEE & TEA`](../assets/svg/primary/cham-primary-white.svg) trắng bên trái.
- Các liên kết mạng xã hội bằng SVG tối giản: `Facebook` · `Instagram` · `TikTok` · `Google Maps`.
- Dòng bản quyền mono nhỏ: `© 2026 CHẠM COFFEE & TEA · ALL RIGHTS RESERVED`.

---

## 5. Danh sách Quy chuẩn UI/UX & Anti-Patterns Bắt Buộc (`ui-ux-pro-max`)

### 5.1. Những lỗi tuyệt đối tránh (Anti-Patterns)
- ❌ **Không dùng ảnh đồ uống tối, mờ, sai tông màu:** Toàn bộ ảnh sản phẩm phải đồng bộ ánh sáng tự nhiên sáng sạch, nền đá/gỗ sáng/trắng.
- ❌ **Không giấu giờ mở cửa & địa chỉ xuống tận cuối trang:** Bắt buộc hiện giờ mở cửa ở Header/Hero và nút Google Maps dễ bấm ngay màn hình đầu.
- ❌ **Không lạm dụng popup quảng cáo / hiệu ứng bay nhảy:** Phá hỏng cảm giác tĩnh tại tối giản của thương hiệu.
- ❌ **Không dùng Emoji thay cho icon giao diện:** Luôn dùng SVG vector sắc nét.
- ❌ **Không dùng màu nâu/be đại trà làm màu nền chính:** Giữ vững bản sắc `Pure White · Sea Mist · Matcha Mist · Ocean Blue · Ink Black`.

### 5.2. Checklist Nghiệm thu Trước Khi Code & Launch
- [ ] **Độ tương phản màu (WCAG AA/AAA):** Mọi chữ nội dung đạt tỷ lệ tương phản tối thiểu `4.5 : 1` (tiêu đề lớn `≥ 3 : 1`).
- [ ] **Thân thiện Mobile Touch:** Mọi nút bấm & tab menu cao tối thiểu `44 px`, khoảng cách giữa 2 nút liền kề `≥ 8 px`, không có nút bé xíu khó chạm.
- [ ] **Responsive chuẩn 4 mốc:** Kiểm tra hiển thị hoàn hảo ở `375 px` (Mobile), `768 px` (Tablet), `1024 px` (Laptop), `1440 px` (Desktop) — không tràn ngang.
- [ ] **Keyboard & Accessibility:** Hỗ trợ điều hướng bàn phím (`Tab`), có viền `focus-visible` rõ màu `#0B4F8A`, mọi ảnh đều có `alt` mô tả chuẩn SEO, tắt animation khi bật `prefers-reduced-motion`.
- [ ] **Tốc độ tải trang & SEO Local:** Ảnh nén định dạng `WebP`, có đủ `favicon.ico`, `apple-touch-icon.png`, `site.webmanifest` (đã có sẵn trong [`assets/web-icons/`](../assets/web-icons/)), gắn **Schema JSON-LD `CafeOrCoffeeShop`** để lên top tìm kiếm Google Maps địa phương.

---

## 6. Thông tin Chủ quán cần điền thêm trước khi Code Website

Trước khi chuyển sang bước lập trình website (chọn tech stack như *Next.js / Astro / HTML-Tailwind tĩnh*), bạn chỉ cần cung cấp thêm 4 thông tin thực tế:
1. **Địa chỉ chính xác & Link Google Maps** của quán.
2. **Số điện thoại / Zalo** và link các kênh chính thức (**Facebook, Instagram, TikTok, GrabFood, ShopeeFood**).
3. **Danh sách món & giá bán chính thức** (nếu thay đổi so với khung menu mẫu).
4. **Công nghệ mong muốn (Tech Stack):** Bạn muốn dựng thành **web tĩnh siêu nhẹ (HTML/CSS/JS — host miễn phí trên GitHub Pages / Vercel)** hay **Next.js / React**?
