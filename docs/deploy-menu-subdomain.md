# Hướng dẫn Deploy Web POS & Order (`https://menu.cham.info.vn`)

Web POS (`menu/`) dùng **chung Database Cloudflare D1 (`DB`)** với Sổ Quỹ (`budget.cham.info.vn`) để tự động liên thông **Menu → Giá Cost → Order & VietQR → Tự trừ Cost tính Lợi nhuận ngày → Tổng dòng tiền Sổ Quỹ**.

---

## Bước 1 — Tạo Project Cloudflare Pages mới cho `menu.cham.info.vn`

1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Chọn kho lưu trữ **`danhngohong1/Ch-m-Cofee`**.
3. Cấu hình Build:
   - **Project name:** `cham-menu` *(hoặc tên bất kỳ)*
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(để trống)*
   - **Build output directory:** `menu`
   - **Root directory:** `/` *(giữ mặc định ở gốc repo để Cloudflare nhận thư mục `/functions/api/pos/`)*
4. Bấm **Save and Deploy**.

---

## Bước 2 — Gắn chung Database D1 (`DB`) với `budget.cham.info.vn`

1. Trong project `cham-menu` vừa tạo → vào **Settings → Bindings (hoặc Functions → D1 database bindings)**.
2. Bấm **Add** → chọn **D1 database**:
   - **Variable name:** `DB` *(bắt buộc viết hoa đúng `DB`)*
   - **D1 database:** chọn **đúng database D1 đang dùng cho `budget.cham.info.vn`**.
3. Lưu lại. *(Các bảng `orders`, `pos_settings`, `costing_state` sẽ tự động được tạo ngay lần mở web đầu tiên — không cần chạy SQL thủ công.)*

---

## Bước 3 — Cài đặt Tài khoản & Mật khẩu Bảo mật (Environment Variables)

Để **không lộ mật khẩu trên GitHub**, bạn cài mật khẩu trực tiếp trong Cloudflare Pages:

1. Vào **Settings → Environment variables → Production → Add variable** (bật **Encrypt**):
   - `POS_ADMIN_PASSWORD` = *(mật khẩu cho 2 tài khoản quản trị **`nhung`** và **`duc`** — xem trọn bộ Order, VietQR, Lợi nhuận, Sổ Quỹ, Cài đặt)*
   - `POS_STAFF_PASSWORD` = *(mật khẩu cho tài khoản **`nhanvien`** — **chỉ** được Order + gen VietQR + xem Đơn hôm nay; ẩn & chặn hoàn toàn Cost, Lợi nhuận và Sổ Quỹ)*
   - `POS_AUTH_SECRET` = *(1 chuỗi ký tự ngẫu nhiên bất kỳ dài 24–32 ký tự để ký cookie đăng nhập)*
2. Vào tab **Deployments → Retry deployment (Redeploy)** để các biến môi trường và D1 binding có hiệu lực.

---

## Bước 4 — Gắn tên miền `menu.cham.info.vn`

1. Vào **Custom domains → Set up a custom domain** → nhập **`menu.cham.info.vn`**.
2. Nếu DNS `cham.info.vn` đang ở Cloudflare, Cloudflare tự tạo bản ghi `CNAME`. Nếu quản lý DNS ở Mắt Bão, thêm bản ghi:
   - **Loại:** `CNAME` · **Host:** `menu` · **Giá trị:** `cham-menu.pages.dev`
3. Chờ 1–2 phút SSL xanh là truy cập được **`https://menu.cham.info.vn`**.

---

## Bước 5 — Cài đặt VietQR & Bảng giá lần đầu

1. Mở **`https://menu.cham.info.vn`**, đăng nhập bằng tài khoản **`nhung`** hoặc **`duc`**.
2. Vào tab **Cài đặt QR & Giá**:
   - Chọn **Ngân hàng**, nhập **Số tài khoản** và **Tên chủ tài khoản** → bấm **Test QR** kiểm tra thử → bấm **Lưu tài khoản VietQR**.
   - Nhập **Giá bán** cho các món (app hiển thị sẵn **Cost** từng món từ `budget.cham.info.vn`) → bấm **Lưu giá bán**.
3. Giao tài khoản **`nhanvien`** cho nhân viên đứng quầy: chỉ cần chọn món → hiện mã **VietQR đúng số tiền** cho khách quét → bấm xác nhận thu tiền là hệ thống tự động trừ Cost và cộng Lợi nhuận ngày cho bạn!
