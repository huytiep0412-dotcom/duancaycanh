# 🌿 Aether Plant Shop

Hệ thống thương mại điện tử bán cây cảnh **Aether Plant Shop** được xây dựng theo kiến trúc Full-Stack (React + Express + MySQL), tích hợp trợ lý AI (Google Gemini), thanh toán trực tuyến (PayOS), nhận diện OCR và các cơ chế bảo mật ứng dụng web (WAF, Rate Limiting, 2FA, Security Logging).

---

## Tính năng chính

### Khách hàng
- **Cửa hàng & Sản phẩm:** Khách truy cập tự do không cần đăng nhập trước — duyệt danh mục, lọc/tìm kiếm cây cảnh, xem chi tiết sản phẩm, thư viện ảnh và đánh giá từ người mua.
- **Giỏ hàng & Thanh toán:** Thêm sản phẩm vào giỏ hàng ngay ở chế độ khách (tự động gộp giỏ khi đăng nhập và quay lại đúng bước thanh toán), áp dụng mã giảm giá (Voucher), quản lý sổ địa chỉ, thanh toán trực tuyến qua **PayOS** (webhook tự động cập nhật trạng thái) và nhận email xác nhận qua Gmail.
- **Tài khoản & Đơn hàng:** Đăng ký, đăng nhập (JWT + bcrypt), xác thực 2 bước (2FA), đổi mật khẩu, quản lý hồ sơ cá nhân, theo dõi đơn hàng (`MyOrders`) và thông báo.
- **Trợ lý AI & Hỗ trợ:** Chatbot tư vấn chăm sóc cây dùng **Google Gemini**, nhận diện hình ảnh/văn bản (OCR), chuyên mục bài viết/blog, đội ngũ chuyên gia và form liên hệ/phản hồi.
- **Trải nghiệm mượt mà:** Thông báo nổi (`Toast`) kèm thanh tiến trình và hộp thoại xác nhận (`ConfirmModal`) thống nhất trên toàn ứng dụng, hiệu ứng chuyển cảnh nhẹ với Framer Motion, phím `Esc` đóng nhanh drawer/modal và trang 404 thân thiện.

### Quản trị viên (Admin)
- Quản lý sản phẩm, hình ảnh, danh mục và tồn kho.
- Quản lý đơn hàng, người dùng, đánh giá, phản hồi khách hàng và bài viết.
- Quản lý tài khoản thụ hưởng, sổ thu chi và thống kê doanh thu.

### Bảo mật & Vận hành
- **HTTP Security Headers** (`helmet`), **CORS** giới hạn theo danh sách domain hợp lệ và giới hạn payload tối đa `1MB`.
- **WAF & Sanitize** (`backend/middleware/wafMiddleware.js`) kết hợp **Rate Limiting đa tầng** (`120 req/phút` toàn API, `10 req/15 phút` cho auth, `15 req/phút` cho AI/OCR, `10 req/5 phút` cho checkout/contact).
- **Security Logging** (`backend/middleware/securityLogger.js`) ghi log truy cập và sự kiện bất thường.
- Chi tiết quy trình bảo mật, sao lưu và ứng phó sự cố xem thêm tại [SECURITY.md](./SECURITY.md).

---

## Công nghệ sử dụng

| Thành phần | Công nghệ chính |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router 7, Framer Motion, Axios, React Icons |
| **Backend** | Node.js, Express 5, MySQL (`mysql2`), JWT, `bcrypt`, Multer, Nodemailer, Helmet, `express-rate-limit` |
| **Tích hợp** | Google Generative AI (`@google/generative-ai`), PayOS (`@payos/node`) |
| **Cơ sở dữ liệu** | MySQL 8.0 (`utf8mb4_unicode_ci`), hỗ trợ dựng nhanh qua Docker Compose |
| **Triển khai** | Vercel (Frontend), Render (Backend) |

---

## Cấu trúc thư mục

```text
duancaycanh/
├── backend/                  # API Server (Express + MySQL)
│   ├── middleware/           # authMiddleware, wafMiddleware, securityLogger
│   ├── routes/               # 15 nhóm API (auth, sanPham, donHang, chatbot, ocr, ...)
│   ├── utils/                # Tiện ích & tự động kiểm tra schema bảo mật
│   ├── uploads/              # Thư mục lưu tệp tải lên
│   ├── db.js                 # Kết nối pool MySQL2 & bộ chuyển đổi tham số
│   ├── server.js             # Entry point Express server
│   ├── .env                  # Biến môi trường local (không commit lên Git)
│   └── package.json
├── frontend/                 # Ứng dụng Web SPA (React + Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/       # Header, CartDrawer, Chatbot, Toast, ConfirmModal, ...
│   │   ├── context/
│   │   ├── pages/            # Shop, Products, ProductDetail, Checkout, Admin, NotFound, ...
│   │   ├── config.js         # Cấu hình API_ORIGIN (local / production)
│   │   └── App.jsx
│   └── package.json
├── tools/                    # Script sao lưu và phục hồi cơ sở dữ liệu
├── AetherPlant_MySQL.sql     # Schema MySQL chuẩn (16 bảng + indexes)
├── DATABASE_SCHEMA.md        # Tài liệu chi tiết lược đồ cơ sở dữ liệu
├── SECURITY.md               # Chính sách bảo mật & kế hoạch backup/recovery
└── docker-compose.yml        # Cấu hình chạy MySQL 8.0 bằng Docker
```

---

## Yêu cầu hệ thống

- **Node.js** `>= 20.x` và **npm** `>= 10.x`
- **Docker Desktop** (khuyên dùng để chạy MySQL 8.0 nhanh gọn) **hoặc** **XAMPP / MySQL Server 8.0** cài trực tiếp trên máy

---

## Hướng dẫn cài đặt và chạy Local

### 1. Cấu hình biến môi trường

Tạo hoặc kiểm tra tệp `backend/.env` với các biến sau:

```env
# Kết nối MySQL
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=AetherPlant
DB_USER=root
DB_PASSWORD=
DB_SSL=false

# Cổng API Server
PORT=5000

# API Key Google Gemini (cho Chatbot & OCR)
GEMINI_API_KEY=your_gemini_api_key

# Thanh toán PayOS
PAYOS_CLIENT_ID=your_payos_client_id
PAYOS_API_KEY=your_payos_api_key
PAYOS_CHECKSUM_KEY=your_payos_checksum_key

# Gửi email xác nhận đơn hàng (tùy chọn - dùng Google App Password 16 ký tự)
GMAIL_USER=
GMAIL_APP_PASSWORD=
# DELIVERY_DAYS=3
```

> **Lưu ý cho Frontend:** Mặc định `frontend/src/config.js` tự trỏ về `http://localhost:5000` khi chạy ở `localhost`. Nếu cần trỏ sang server khác, tạo tệp `frontend/.env` với biến `VITE_API_ORIGIN=http://localhost:5000`.

### 2. Khởi tạo Cơ sở dữ liệu MySQL

#### Cách 1: Dùng Docker Compose (Khuyên dùng)

Mở **Docker Desktop**, sau đó tại thư mục gốc dự án chạy:

```bash
docker compose up -d
```

Container `aetherplant-mysql` (MySQL 8.0) sẽ tự mở cổng `3306`, tạo database `AetherPlant` (mật khẩu `root` trống khớp với `backend/.env`) và tự động nạp toàn bộ 16 bảng từ `AetherPlant_MySQL.sql`.

Một số lệnh Docker hay dùng:

```bash
# Kiểm tra trạng thái container & danh sách bảng
docker ps --filter "name=aetherplant-mysql"
docker exec aetherplant-mysql mysql -u root -e "SHOW TABLES;" AetherPlant

# Tắt container (giữ nguyên dữ liệu)
docker compose down

# Xóa toàn bộ dữ liệu để nạp lại schema từ đầu
docker compose down -v && docker compose up -d
```

#### Cách 2: Dùng XAMPP / MySQL Local

1. Khởi động dịch vụ **MySQL** trên cổng `3306`.
2. Tạo database tên `AetherPlant` với charset `utf8mb4_unicode_ci`.
3. Import tệp `AetherPlant_MySQL.sql` (qua phpMyAdmin hoặc CLI `mysql -u root AetherPlant < AetherPlant_MySQL.sql`).

### 3. Cài đặt thư viện và chạy Backend

```bash
cd backend
npm install
npm run dev
```

- Server chạy tại: `http://localhost:5000`
- Kiểm tra nhanh: truy cập `http://localhost:5000/` sẽ trả về JSON `🌿 Aether API đang chạy!`.
- Chạy chế độ production: `npm start`.

### 4. Cài đặt thư viện và chạy Frontend

Mở một terminal mới tại thư mục gốc dự án:

```bash
cd frontend
npm install
npm run dev
```

- Ứng dụng chạy tại: `http://localhost:5173`
- Build bản production: `npm run build` (xem trước bằng `npm run preview`).

---

## Các nhóm API chính

| Prefix | Chức năng |
| :--- | :--- |
| `/api/auth` | Đăng ký, đăng nhập, xác thực 2FA, đổi mật khẩu |
| `/api/san-pham` | Quản lý và truy vấn sản phẩm cây cảnh |
| `/api/danh-muc` | Quản lý danh mục sản phẩm |
| `/api/don-hang` | Tạo đơn hàng, lịch sử đơn hàng, webhook thanh toán PayOS |
| `/api/nguoi-dung` | Hồ sơ người dùng, địa chỉ giao hàng, quản lý tài khoản |
| `/api/danh-gia` | Đánh giá và bình luận sản phẩm |
| `/api/bai-viet` | Quản lý bài viết / blog chăm sóc cây |
| `/api/kho` | Quản lý tồn kho |
| `/api/chatbot` | Trợ lý AI tư vấn cây cảnh (Gemini) |
| `/api/ocr` | Nhận diện nội dung từ hình ảnh (Gemini) |
| `/api/thong-ke` | Báo cáo, thống kê tổng quan cho Admin |
| `/api/contact` | Gửi và quản lý phản hồi khách hàng |
| `/api/experts` | Thông tin đội ngũ chuyên gia |
| `/api/notifications` | Thông báo người dùng |
| `/api/thu-chi` | Quản lý thu chi nội bộ |

---

## Tài liệu liên quan

- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Chi tiết cấu trúc các bảng và quan hệ dữ liệu.
- [SECURITY.md](./SECURITY.md) — Tiêu chuẩn bảo mật, cấu hình Cloudflare/WAF, sao lưu 3-2-1 và quy trình xử lý sự cố.
