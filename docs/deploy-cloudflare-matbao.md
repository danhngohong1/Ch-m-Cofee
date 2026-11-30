# Hướng dẫn Deploy Website Chạm Coffee & Tea lên Cloudflare Pages & Gắn Tên Miền Mắt Bão

> **Chi phí:** **0đ vĩnh viễn** · **Băng thông:** Không giới hạn · **HTTPS (SSL):** Tự động · **Tự cập nhật:** Mỗi lần push lên GitHub, web tự cập nhật sau ~10 giây.

---

## Bước 1 — Deploy từ GitHub lên Cloudflare Pages (~2 phút)

1. Đăng nhập **[Cloudflare Dashboard](https://dash.cloudflare.com/)** *(tạo tài khoản miễn phí nếu chưa có)*.
2. Ở cột menu trái, chọn **Workers & Pages** → bấm **Create** → chọn tab **Pages** → bấm **Connect to Git**.
3. Kết nối tài khoản GitHub và chọn kho lưu trữ **`danhngohong1/Ch-m-Cofee`**.
4. Ở màn hình **Set up builds and deployments**, điền đúng **3 thông số** sau:
   - **Project name:** `cham-coffee-tea` *(tên tùy chọn)*
   - **Production branch:** `main`
   - **Build command:** *(để trống)*
   - **Build output directory:** `web`
5. Bấm **Save and Deploy**. Sau khoảng 10–20 giây, web sẽ chạy ngay tại địa chỉ tạm `https://cham-coffee-tea.pages.dev`.

---

## Bước 2 — Chuyển Nameserver tên miền từ Mắt Bão sang Cloudflare (~3 phút)

*(Giúp quản lý DNS siêu nhanh tại Việt Nam, trỏ thẳng được tên miền gốc không cần `www` và tự động cấp chứng chỉ HTTPS.)*

1. Trên **Cloudflare Dashboard**, chọn **Websites** → bấm **Add a site** → nhập tên miền bạn mua ở Mắt Bão (ví dụ `chamcoffee.vn`) → chọn gói **Free ($0)** → **Continue**.
2. Cloudflare sẽ cấp cho bạn **2 dòng Nameserver** (có dạng như `alex.ns.cloudflare.com` và `luna.ns.cloudflare.com`).
3. Đăng nhập trang quản trị **Mắt Bão (`https://id.matbao.net`)**:
   - Vào mục **Tên miền** → chọn tên miền của bạn → chọn **Quản lý Nameserver (DNS Server)**.
   - Chọn **Sử dụng Nameserver riêng**, xóa Nameserver cũ và dán đúng **2 dòng Nameserver của Cloudflare** → bấm **Lưu / Cập nhật**.
4. Chờ 5–30 phút để Cloudflare báo trạng thái **Active** (có email xác nhận).

---

## Bước 3 — Gắn Tên Miền Riêng vào Website (~1 phút)

1. Quay lại **Workers & Pages** → chọn project **`cham-coffee-tea`** → chọn tab **Custom domains**.
2. Bấm **Set up a custom domain**:
   - Nhập tên miền gốc (vd: `chamcoffee.vn`) → bấm **Continue** → **Activate domain** *(Cloudflare tự tạo bản ghi DNS và tự cấp SSL ổ khóa xanh)*.
3. *(Tùy chọn)* Thêm thêm `www.chamcoffee.vn` để khách gõ `www` cũng vào bình thường.
4. Xong! Khi mở `https://chamcoffee.vn`, website **Chạm Coffee & Tea** sẽ chạy mượt với HTTPS và tốc độ CDN tại Việt Nam.

---

## Cách cập nhật nội dung sau này (Sửa giá / đổi địa chỉ / thêm món)

- Chỉ cần sửa trực tiếp file **[`web/index.html`](../web/index.html)** (các vị trí cần điền thông tin thật: *Địa chỉ quán*, *Link Google Maps*, *Hotline/Zalo*, *Link GrabFood / ShopeeFood / BeFood* và *Menu/Giá bán*).
- Commit và push lên branch `main` trên GitHub → **Cloudflare Pages tự động cập nhật bản mới trong 10 giây**, không cần thao tác lại bất cứ bước nào ở trên.
