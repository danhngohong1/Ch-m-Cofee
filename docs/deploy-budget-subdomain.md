# Hướng dẫn Deploy `https://budget.cham.info.vn` (Quản Lý Ngân Sách Chạm)

> **Chi phí:** **0đ vĩnh viễn** trên Cloudflare Pages + Cloudflare D1 (SQLite) — tự động đồng bộ dữ liệu thời gian thực giữa điện thoại của **Nhung** và **Đức**.

---

## Bước 1 — Tạo Project Cloudflare Pages cho `budget/` (~1 phút)

1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Chọn lại đúng repo **`danhngohong1/Ch-m-Cofee`** và điền:
   - **Project name:** `cham-budget`
   - **Production branch:** `main`
   - **Build command:** *(để trống)*
   - **Build output directory:** `budget`
3. Bấm **Save and Deploy**.

---

## Bước 2 — Gắn Tên Miền Phụ `budget.cham.info.vn` (~30 giây)

1. Trong project **`cham-budget`** → chọn tab **Custom domains** → bấm **Set up a custom domain**.
2. Nhập chính xác: **`budget.cham.info.vn`** → bấm **Continue → Activate domain**.
3. Vì `cham.info.vn` đã dùng Nameserver của Cloudflare, Cloudflare sẽ **tự động tạo bản ghi DNS CNAME và cấp HTTPS** sau 1–2 phút.

---

## Bước 3 — Bật Đồng Bộ Dữ Liệu Chung Cho Nhung & Đức bằng Cloudflare D1 *(Miễn phí — ~2 phút)*

*(Mặc định nếu chưa gắn D1, app vẫn chạy ngay bằng bộ nhớ máy `localStorage`. Khi gắn D1 bên dưới, mọi khoản chi/nạp Nhung nhập trên máy Nhung sẽ hiện ngay lập tức trên máy Đức!)*

1. Trên menu trái Cloudflare Dashboard, chọn **Storage & Databases → D1 SQL Database → Create**.
   - Đặt tên: **`cham-budget-db`** → bấm **Create**.
2. Mở **`cham-budget-db`** → chọn tab **Console** → dán nội dung file [`budget/schema.sql`](../budget/schema.sql) và bấm **Execute**:
   ```sql
   CREATE TABLE IF NOT EXISTS transactions (
     id TEXT PRIMARY KEY,
     type TEXT NOT NULL CHECK (type IN ('expense', 'deposit')),
     amount INTEGER NOT NULL CHECK (amount > 0),
     description TEXT NOT NULL,
     category TEXT NOT NULL,
     person TEXT NOT NULL CHECK (person IN ('Nhung', 'Đức')),
     date TEXT NOT NULL,
     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
   );
   ```
3. Quay lại **Workers & Pages → `cham-budget` → Settings → Bindings → Add → D1 database**:
   - **Variable name:** `DB` *(viết đúng 2 chữ hoa `DB`)*
   - **D1 database:** chọn `cham-budget-db` → bấm **Save**.
4. Vào tab **Deployments** → bấm **Retry deployment** ở bản mới nhất.  
   Mở `https://budget.cham.info.vn`, góc phải trên sẽ chuyển sang chấm xanh **`● Đồng bộ Cloud (D1)`**!

*(Mẹo bảo mật nội bộ: Bạn có thể bật thêm **Cloudflare Zero Trust → Access** miễn phí chỉ cho phép đúng 2 email của Nhung & Đức đăng nhập vào `budget.cham.info.vn`.)*
