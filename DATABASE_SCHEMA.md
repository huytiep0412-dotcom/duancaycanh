# Tài Liệu Thiết Kế & Khởi Tạo Cơ Sở Dữ Liệu (V2 — Chuẩn Hóa) — Aether Plant Shop

Tài liệu này là phiên bản **Database V2 đã được chuẩn hóa toàn diện** cho hệ thống **Aether Plant Shop** (SQL Server / T-SQL), khắc phục toàn bộ các điểm yếu của phiên bản cũ về khóa ngoại, ràng buộc toàn vẹn, đặt tên cột, kiểu dữ liệu, lịch sử kho, giỏ hàng và index hiệu năng.

> File SQL chạy trực tiếp trong SSMS được xuất kèm tại: `AetherPlant_V2.sql`

---

## 1. Thông Tin Kết Nối Local (`backend/.env`)

```env
DB_SERVER=localhost
DB_PORT=1433
DB_NAME=AetherPlant
DB_USER=saa
DB_PASSWORD=1234
DB_ENCRYPT=false
DB_TRUST_CERT=true
```

---

## 2. Tóm Tắt Các Điểm Đã Chuẩn Hóa So Với V1

| Hạng mục | Bản cũ (V1) | Bản mới (V2) |
| :--- | :--- | :--- |
| **Số lượng bảng** | 16 bảng | **18 bảng** (thêm `LichSuKho`, `GioHang`) |
| **Quy chuẩn đặt tên** | Trộn `snake_case` + `PascalCase` + Anh/Việt (`user_id`, `is_default`, `PayOSOrderCode`) | **100% `snake_case` tiếng Việt** (`id_nguoi_dung`, `la_mac_dinh`, `payos_order_code`, `trang_thai_thanh_toan`, ...) |
| **Phân quyền `NguoiDung`** | Dư thừa cả `vai_tro` và `la_admin` | Bỏ `la_admin`, dùng duy nhất `vai_tro` + `CHECK` |
| **Địa chỉ người dùng** | Trùng giữa `NguoiDung.dia_chi` và `DiaChiNguoiDung` | Bỏ `NguoiDung.dia_chi`, dùng duy nhất `DiaChiNguoiDung` + Filtered Unique Index (mỗi user tối đa 1 địa chỉ mặc định) |
| **Liên kết Voucher** | `DonHang` không nối `Vouchers` | Thêm `id_voucher` (FK), `tien_giam_gia`, `phi_van_chuyen`, `tong_thanh_toan` vào `DonHang` |
| **Thông tin người nhận** | `DonHang` chỉ có `dia_chi_giao_hang` | Thêm `ten_nguoi_nhan`, `sdt_nguoi_nhan` (snapshot tại lúc đặt) |
| **Liên kết Thu Chi** | `ThuChi` không nối `DonHang` | Thêm `id_don_hang` (FK nullable) + Filtered Unique Index chống ghi trùng phiếu Thu đơn hàng |
| **Liên kết Phản hồi** | `PhanHoiKhachHang` chỉ dò qua email | Thêm `id_nguoi_dung` (FK nullable, hỗ trợ cả khách vãng lai) |
| **Toàn vẹn dữ liệu** | FK cho phép `NULL`, thiếu `CHECK`/`UNIQUE` | Bắt buộc `NOT NULL` cho mọi FK cần thiết, thêm đầy đủ `CHECK` (chống giá/tồn kho âm) và `UNIQUE` |
| **Kiểu dữ liệu** | Dùng `NVARCHAR` cho mã/email/SĐT, `FLOAT` cho điểm TB | Đổi sang `VARCHAR` cho chuỗi ASCII, `DECIMAL(3,2)` cho `diem_danh_gia_tb`, thêm `da_xoa` (soft delete) ở `SanPham` |
| **Hiệu năng** | Không có Non-Clustered Index | Đánh đầy đủ **14 Non-Clustered Index & Filtered Unique Index** cho FK và cột lọc |

---

## 3. Sơ Đồ Quan Hệ Thực Thể (ERD — V2)

```mermaid
erDiagram
    NguoiDung ||--o{ DiaChiNguoiDung : "có nhiều"
    NguoiDung ||--o{ GioHang : "có"
    NguoiDung ||--o{ DonHang : "đặt"
    NguoiDung ||--o{ DanhGia : "viết"
    NguoiDung ||--o{ BaiViet : "tác giả"
    NguoiDung ||--o{ ThongBao : "nhận"
    NguoiDung ||--o{ PhanHoiKhachHang : "gửi"
    NguoiDung ||--o{ LichSuKho : "thực hiện"

    DanhMuc ||--o{ SanPham : "chứa"
    SanPham ||--o{ AnhSanPham : "có nhiều"
    SanPham ||--o{ GioHang : "nằm trong"
    SanPham ||--o{ ChiTietDonHang : "nằm trong"
    SanPham ||--o{ DanhGia : "được đánh giá"
    SanPham ||--o{ LichSuKho : "biến động"

    Vouchers ||--o{ DonHang : "áp dụng"
    TaiKhoanThuHuong ||--o{ DonHang : "nhận chuyển khoản"
    TaiKhoanThuHuong ||--o{ ThuChi : "dòng tiền qua"
    DonHang ||--o{ ChiTietDonHang : "gồm"
    DonHang ||--o| ThuChi : "ghi nhận thu"
    DonHang ||--o{ LichSuKho : "xuất kho"

    NguoiDung ||--o| ChuyenGia : "hồ sơ chuyên gia"
    ChuyenGia ||--o{ BaiViet : "cố vấn"
    DanhMucBlog ||--o{ BaiViet : "phân loại"
```

> **18/18 bảng đều được liên kết chặt chẽ thành 1 sơ đồ thống nhất (không còn bảng tách rời).**

---

## 4. Đặc Tả Danh Sách 18 Bảng (V2)

| STT | Tên bảng | Mô tả | Khóa ngoại (FK) |
| :-: | :--- | :--- | :--- |
| 1 | `NguoiDung` | Khách hàng & quản trị viên | — |
| 2 | `DiaChiNguoiDung` | Sổ địa chỉ giao hàng | `id_nguoi_dung` → `NguoiDung(id)` (`CASCADE`) |
| 3 | `DanhMuc` | Danh mục sản phẩm | — |
| 4 | `SanPham` | Sản phẩm, giá, tồn kho, soft delete | `id_danh_muc` → `DanhMuc(id)` |
| 5 | `AnhSanPham` | Ảnh sản phẩm (tối đa 1 ảnh chính/SP) | `id_san_pham` → `SanPham(id)` (`CASCADE`) |
| 6 | `GioHang` | Giỏ hàng đồng bộ server theo user | `id_nguoi_dung` → `NguoiDung(id)` (`CASCADE`), `id_san_pham` → `SanPham(id)` (`CASCADE`) |
| 7 | `Vouchers` | Mã giảm giá | — |
| 8 | `TaiKhoanThuHuong` | Tài khoản ngân hàng nhận tiền | — |
| 9 | `DonHang` | Đơn hàng, snapshot người nhận, voucher, PayOS | `id_nguoi_dung` → `NguoiDung(id)`, `id_voucher` → `Vouchers(id)`, `id_tai_khoan_thu_huong` → `TaiKhoanThuHuong(id)` |
| 10 | `ChiTietDonHang` | Chi tiết sản phẩm trong đơn | `id_don_hang` → `DonHang(id)` (`CASCADE`), `id_san_pham` → `SanPham(id)` |
| 11 | `LichSuKho` | Lịch sử nhập/xuất/điều chỉnh tồn kho | `id_san_pham` → `SanPham(id)`, `id_don_hang` → `DonHang(id)`, `id_nguoi_thuc_hien` → `NguoiDung(id)` |
| 12 | `DanhMucBlog` | Danh mục bài viết | — |
| 13 | `ChuyenGia` | Chuyên gia tư vấn | `id_nguoi_dung` → `NguoiDung(id)` (`SET NULL`) |
| 14 | `BaiViet` | Tin tức & hướng dẫn chăm sóc | `id_danh_muc` → `DanhMucBlog(id)`, `id_tac_gia` → `NguoiDung(id)`, `id_chuyen_gia` → `ChuyenGia(id)` (`SET NULL`) |
| 15 | `DanhGia` | Đánh giá sản phẩm (1–5 sao, 1 lần/user/SP) | `id_san_pham` → `SanPham(id)` (`CASCADE`), `id_nguoi_dung` → `NguoiDung(id)` |
| 16 | `PhanHoiKhachHang` | Liên hệ & phản hồi khách hàng | `id_nguoi_dung` → `NguoiDung(id)` (nullable) |
| 17 | `ThongBao` | Thông báo gửi người dùng | `id_nguoi_dung` → `NguoiDung(id)` (`CASCADE`) |
| 18 | `ThuChi` | Sổ quỹ thu chi gắn kết đơn hàng | `id_don_hang` → `DonHang(id)` (nullable), `id_tai_khoan_thu_huong` → `TaiKhoanThuHuong(id)` (nullable) |

---

## 5. SQL Script Tạo Database V2 Hoàn Chỉnh (DDL + Indexes)

```sql
/* ===========================================================
   BƯỚC 1: TẠO DATABASE AetherPlant
   =========================================================== */
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'AetherPlant')
BEGIN
    CREATE DATABASE AetherPlant;
END
GO

USE AetherPlant;
GO

/* ===========================================================
   BƯỚC 2: XOÁ BẢNG CŨ (ĐÚNG THỨ TỰ KHÓA NGOẠI)
   =========================================================== */
IF OBJECT_ID('ThuChi', 'U') IS NOT NULL DROP TABLE ThuChi;
IF OBJECT_ID('LichSuKho', 'U') IS NOT NULL DROP TABLE LichSuKho;
IF OBJECT_ID('ChiTietDonHang', 'U') IS NOT NULL DROP TABLE ChiTietDonHang;
IF OBJECT_ID('GioHang', 'U') IS NOT NULL DROP TABLE GioHang;
IF OBJECT_ID('DanhGia', 'U') IS NOT NULL DROP TABLE DanhGia;
IF OBJECT_ID('BaiViet', 'U') IS NOT NULL DROP TABLE BaiViet;
IF OBJECT_ID('ChuyenGia', 'U') IS NOT NULL DROP TABLE ChuyenGia;
IF OBJECT_ID('ThongBao', 'U') IS NOT NULL DROP TABLE ThongBao;
IF OBJECT_ID('PhanHoiKhachHang', 'U') IS NOT NULL DROP TABLE PhanHoiKhachHang;
IF OBJECT_ID('DonHang', 'U') IS NOT NULL DROP TABLE DonHang;
IF OBJECT_ID('Vouchers', 'U') IS NOT NULL DROP TABLE Vouchers;
IF OBJECT_ID('TaiKhoanThuHuong', 'U') IS NOT NULL DROP TABLE TaiKhoanThuHuong;
IF OBJECT_ID('AnhSanPham', 'U') IS NOT NULL DROP TABLE AnhSanPham;
IF OBJECT_ID('SanPham', 'U') IS NOT NULL DROP TABLE SanPham;
IF OBJECT_ID('DanhMucBlog', 'U') IS NOT NULL DROP TABLE DanhMucBlog;
IF OBJECT_ID('DanhMuc', 'U') IS NOT NULL DROP TABLE DanhMuc;
IF OBJECT_ID('DiaChiNguoiDung', 'U') IS NOT NULL DROP TABLE DiaChiNguoiDung;
IF OBJECT_ID('NguoiDung', 'U') IS NOT NULL DROP TABLE NguoiDung;
GO

/* ===========================================================
   BƯỚC 3: TẠO 18 BẢNG CHUẨN HÓA (V2)
   =========================================================== */

-- [1] NguoiDung: Tài khoản khách hàng & quản trị viên
CREATE TABLE NguoiDung (
    id              INT PRIMARY KEY IDENTITY(1,1),
    email           VARCHAR(255)  NOT NULL UNIQUE,
    mat_khau_hash   VARCHAR(255)  NOT NULL,
    ho_ten          NVARCHAR(255) NOT NULL,
    so_dien_thoai   VARCHAR(20)   NULL,
    vai_tro         NVARCHAR(50)  NOT NULL DEFAULT N'Khách hàng'
                    CONSTRAINT CK_NguoiDung_VaiTro CHECK (vai_tro IN (N'Khách hàng', N'Admin', N'Admin Tổng')),
    anh_dai_dien    NVARCHAR(500) NULL,
    dang_hoat_dong  BIT           NOT NULL DEFAULT 1,
    so_cccd         VARCHAR(20)   NULL,
    ngay_sinh       DATE          NULL,
    gioi_tinh       NVARCHAR(10)  NULL
                    CONSTRAINT CK_NguoiDung_GioiTinh CHECK (gioi_tinh IS NULL OR gioi_tinh IN (N'Nam', N'Nữ', N'Khác')),
    que_quan        NVARCHAR(500) NULL,
    ngay_tao        DATETIME      NOT NULL DEFAULT GETDATE(),
    ngay_cap_nhat   DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [2] DiaChiNguoiDung: Sổ địa chỉ giao hàng
CREATE TABLE DiaChiNguoiDung (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung   INT           NOT NULL FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE CASCADE,
    ho_ten          NVARCHAR(255) NOT NULL,
    so_dien_thoai   VARCHAR(20)   NOT NULL,
    dia_chi         NVARCHAR(500) NOT NULL,
    la_mac_dinh     BIT           NOT NULL DEFAULT 0,
    ngay_tao        DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [3] DanhMuc: Danh mục sản phẩm
CREATE TABLE DanhMuc (
    id              INT PRIMARY KEY IDENTITY(1,1),
    ten_danh_muc    NVARCHAR(255) NOT NULL,
    duong_dan_seo   VARCHAR(255)  NOT NULL UNIQUE
);

-- [4] SanPham: Thông tin sản phẩm & tồn kho
CREATE TABLE SanPham (
    id                  INT PRIMARY KEY IDENTITY(1,1),
    ten_san_pham        NVARCHAR(255) NOT NULL,
    duong_dan_seo       VARCHAR(255)  NOT NULL UNIQUE,
    ma_sku              VARCHAR(50)   NOT NULL UNIQUE,
    id_danh_muc         INT           NOT NULL FOREIGN KEY REFERENCES DanhMuc(id),
    gia_ban             DECIMAL(18,2) NOT NULL CONSTRAINT CK_SanPham_GiaBan CHECK (gia_ban >= 0),
    gia_cu              DECIMAL(18,2) NULL     CONSTRAINT CK_SanPham_GiaCu  CHECK (gia_cu IS NULL OR gia_cu >= 0),
    gia_nhap            DECIMAL(18,2) NOT NULL DEFAULT 0 CONSTRAINT CK_SanPham_GiaNhap CHECK (gia_nhap >= 0),
    so_luong_kho        INT           NOT NULL DEFAULT 0 CONSTRAINT CK_SanPham_TonKho  CHECK (so_luong_kho >= 0),
    so_luong_toi_thieu  INT           NOT NULL DEFAULT 5 CONSTRAINT CK_SanPham_ToiThieu CHECK (so_luong_toi_thieu >= 0),
    trang_thai          NVARCHAR(50)  NOT NULL DEFAULT N'Đang bán'
                        CONSTRAINT CK_SanPham_TrangThai CHECK (trang_thai IN (N'Đang bán', N'Hết hàng', N'Ẩn')),
    nhan_san_pham       NVARCHAR(50)  NULL, -- 'Bán chạy', 'Mới', 'Giảm giá'
    chat_lieu_chau      NVARCHAR(100) NULL,
    don_vi              NVARCHAR(50)  NOT NULL DEFAULT N'Chậu',
    mo_ta               NVARCHAR(MAX) NULL,
    huong_dan_cham_soc  NVARCHAR(MAX) NULL,
    diem_danh_gia_tb    DECIMAL(3,2)  NOT NULL DEFAULT 0 CONSTRAINT CK_SanPham_DiemTB CHECK (diem_danh_gia_tb BETWEEN 0 AND 5),
    tong_luot_danh_gia  INT           NOT NULL DEFAULT 0 CONSTRAINT CK_SanPham_LuotDG CHECK (tong_luot_danh_gia >= 0),
    ngay_nhap_cuoi      DATETIME      NULL,
    da_xoa              BIT           NOT NULL DEFAULT 0, -- Soft delete
    ngay_tao            DATETIME      NOT NULL DEFAULT GETDATE(),
    ngay_cap_nhat       DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [5] AnhSanPham: Thư viện ảnh sản phẩm
CREATE TABLE AnhSanPham (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham     INT           NOT NULL FOREIGN KEY REFERENCES SanPham(id) ON DELETE CASCADE,
    duong_dan_anh   NVARCHAR(500) NOT NULL,
    la_anh_chinh    BIT           NOT NULL DEFAULT 0
);

-- [6] GioHang: Giỏ hàng đồng bộ theo tài khoản
CREATE TABLE GioHang (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung   INT      NOT NULL FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE CASCADE,
    id_san_pham     INT      NOT NULL FOREIGN KEY REFERENCES SanPham(id)   ON DELETE CASCADE,
    so_luong        INT      NOT NULL DEFAULT 1 CONSTRAINT CK_GioHang_SoLuong CHECK (so_luong > 0),
    ngay_them       DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT UQ_GioHang_User_SanPham UNIQUE (id_nguoi_dung, id_san_pham)
);

-- [7] Vouchers: Mã giảm giá
CREATE TABLE Vouchers (
    id                          INT PRIMARY KEY IDENTITY(1,1),
    ma_voucher                  VARCHAR(50)   NOT NULL UNIQUE,
    mo_ta                       NVARCHAR(255) NULL,
    loai_giam_gia               VARCHAR(20)   NOT NULL DEFAULT 'PhanTram'
                                CONSTRAINT CK_Vouchers_Loai CHECK (loai_giam_gia IN ('PhanTram', 'TienMat')),
    gia_tri                     DECIMAL(18,2) NOT NULL CONSTRAINT CK_Vouchers_GiaTri CHECK (gia_tri > 0),
    gia_tri_don_hang_toi_thieu  DECIMAL(18,2) NOT NULL DEFAULT 0 CONSTRAINT CK_Vouchers_ToiThieu CHECK (gia_tri_don_hang_toi_thieu >= 0),
    giam_toi_da                 DECIMAL(18,2) NULL     CONSTRAINT CK_Vouchers_GiamToiDa CHECK (giam_toi_da IS NULL OR giam_toi_da >= 0),
    so_luong                    INT           NOT NULL DEFAULT 0 CONSTRAINT CK_Vouchers_SoLuong CHECK (so_luong >= 0),
    ngay_bat_dau                DATETIME      NOT NULL DEFAULT GETDATE(),
    ngay_ket_thuc               DATETIME      NULL,
    trang_thai                  BIT           NOT NULL DEFAULT 1
);

-- [8] TaiKhoanThuHuong: Tài khoản ngân hàng nhận tiền
CREATE TABLE TaiKhoanThuHuong (
    id              INT PRIMARY KEY IDENTITY(1,1),
    ten_ngan_hang   NVARCHAR(255) NOT NULL,
    so_tai_khoan    VARCHAR(50)   NOT NULL,
    chu_tai_khoan   NVARCHAR(255) NOT NULL,
    la_mac_dinh     BIT           NOT NULL DEFAULT 0,
    trang_thai      BIT           NOT NULL DEFAULT 1
);

-- [9] DonHang: Đơn đặt hàng & Thanh toán PayOS
CREATE TABLE DonHang (
    id                      INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung           INT           NOT NULL FOREIGN KEY REFERENCES NguoiDung(id),
    id_voucher              INT           NULL     FOREIGN KEY REFERENCES Vouchers(id),
    id_tai_khoan_thu_huong  INT           NULL     FOREIGN KEY REFERENCES TaiKhoanThuHuong(id),
    ten_nguoi_nhan          NVARCHAR(255) NOT NULL,
    sdt_nguoi_nhan          VARCHAR(20)   NOT NULL,
    dia_chi_giao_hang       NVARCHAR(500) NOT NULL,
    tong_tien_hang          DECIMAL(18,2) NOT NULL CONSTRAINT CK_DonHang_TongTienHang CHECK (tong_tien_hang >= 0),
    phi_van_chuyen          DECIMAL(18,2) NOT NULL DEFAULT 0 CONSTRAINT CK_DonHang_PhiShip CHECK (phi_van_chuyen >= 0),
    tien_giam_gia           DECIMAL(18,2) NOT NULL DEFAULT 0 CONSTRAINT CK_DonHang_GiamGia CHECK (tien_giam_gia >= 0),
    tong_thanh_toan         AS (CASE WHEN (tong_tien_hang + phi_van_chuyen - tien_giam_gia) < 0 THEN 0 ELSE (tong_tien_hang + phi_van_chuyen - tien_giam_gia) END) PERSISTED,
    phuong_thuc_thanh_toan  NVARCHAR(50)  NOT NULL DEFAULT N'COD'
                            CONSTRAINT CK_DonHang_PTTT CHECK (phuong_thuc_thanh_toan IN (N'COD', N'VietQR', N'Chuyển khoản')),
    trang_thai_don_hang     NVARCHAR(50)  NOT NULL DEFAULT N'Chờ xác nhận'
                            CONSTRAINT CK_DonHang_TrangThai CHECK (trang_thai_don_hang IN (N'Chờ thanh toán', N'Chờ xác nhận', N'Đang xử lý', N'Đang giao', N'Đã giao', N'Đã hủy', N'Thanh toán thất bại')),
    ghi_chu                 NVARCHAR(500) NULL,
    -- Thông tin PayOS (chuẩn hóa snake_case)
    payos_order_code        BIGINT        NULL,
    payos_checkout_url      NVARCHAR(500) NULL,
    payos_qr_code           NVARCHAR(MAX) NULL,
    trang_thai_thanh_toan   VARCHAR(50)   NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'PAID', 'CANCELLED', 'FAILED'
    ngay_thanh_toan         DATETIME      NULL,
    ngay_dat                DATETIME      NOT NULL DEFAULT GETDATE(),
    ngay_cap_nhat           DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [9] ChiTietDonHang: Sản phẩm trong từng đơn hàng
CREATE TABLE ChiTietDonHang (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_don_hang     INT           NOT NULL FOREIGN KEY REFERENCES DonHang(id) ON DELETE CASCADE,
    id_san_pham     INT           NOT NULL FOREIGN KEY REFERENCES SanPham(id),
    so_luong        INT           NOT NULL CONSTRAINT CK_ChiTietDonHang_SoLuong CHECK (so_luong > 0),
    gia_don_vi      DECIMAL(18,2) NOT NULL CONSTRAINT CK_ChiTietDonHang_Gia     CHECK (gia_don_vi >= 0),
    thanh_tien      AS (so_luong * gia_don_vi) PERSISTED,
    CONSTRAINT UQ_ChiTietDonHang_Don_SP UNIQUE (id_don_hang, id_san_pham)
);

-- [10] LichSuKho: Nhật ký nhập / xuất / điều chỉnh kho
CREATE TABLE LichSuKho (
    id                  INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham         INT           NOT NULL FOREIGN KEY REFERENCES SanPham(id),
    id_don_hang         INT           NULL     FOREIGN KEY REFERENCES DonHang(id),
    id_nguoi_thuc_hien  INT           NULL     FOREIGN KEY REFERENCES NguoiDung(id),
    loai_giao_dich      NVARCHAR(30)  NOT NULL
                        CONSTRAINT CK_LichSuKho_Loai CHECK (loai_giao_dich IN (N'Nhập kho', N'Xuất bán', N'Hoàn kho', N'Điều chỉnh')),
    so_luong_thay_doi   INT           NOT NULL CONSTRAINT CK_LichSuKho_ThayDoi CHECK (so_luong_thay_doi <> 0),
    ton_truoc           INT           NOT NULL CONSTRAINT CK_LichSuKho_TonTruoc CHECK (ton_truoc >= 0),
    ton_sau             INT           NOT NULL CONSTRAINT CK_LichSuKho_TonSau   CHECK (ton_sau >= 0),
    gia_nhap_don_vi     DECIMAL(18,2) NULL     CONSTRAINT CK_LichSuKho_GiaNhap  CHECK (gia_nhap_don_vi IS NULL OR gia_nhap_don_vi >= 0),
    ghi_chu             NVARCHAR(500) NULL,
    ngay_tao            DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [12] DanhMucBlog: Danh mục bài viết
CREATE TABLE DanhMucBlog (
    id              INT PRIMARY KEY IDENTITY(1,1),
    ten             NVARCHAR(255) NOT NULL
);

-- [13] ChuyenGia: Chuyên gia tư vấn (liên kết tài khoản hệ thống)
CREATE TABLE ChuyenGia (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung   INT           NULL FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE SET NULL,
    ho_ten          NVARCHAR(255) NOT NULL,
    vai_tro         NVARCHAR(100) NULL,
    hinh_anh        NVARCHAR(500) NULL,
    mo_ta           NVARCHAR(MAX) NULL,
    kinh_nghiem     NVARCHAR(100) NULL,
    chuyen_mon      NVARCHAR(255) NULL,
    email           VARCHAR(255)  NULL,
    social_fb       NVARCHAR(255) NULL,
    social_ig       NVARCHAR(255) NULL
);

-- [14] BaiViet: Bài viết & Tin tức (gắn chuyên gia cố vấn)
CREATE TABLE BaiViet (
    id              INT PRIMARY KEY IDENTITY(1,1),
    ma_bai_viet     VARCHAR(50)   NULL UNIQUE,
    tieu_de         NVARCHAR(500) NOT NULL,
    duong_dan_seo   VARCHAR(500)  NOT NULL UNIQUE,
    id_danh_muc     INT           NOT NULL FOREIGN KEY REFERENCES DanhMucBlog(id),
    id_tac_gia      INT           NOT NULL FOREIGN KEY REFERENCES NguoiDung(id),
    id_chuyen_gia   INT           NULL     FOREIGN KEY REFERENCES ChuyenGia(id) ON DELETE SET NULL,
    tom_tat         NVARCHAR(MAX) NULL,
    noi_dung        NVARCHAR(MAX) NULL,
    anh_bia         NVARCHAR(500) NULL,
    trang_thai      NVARCHAR(50)  NOT NULL DEFAULT N'Bản nháp'
                    CONSTRAINT CK_BaiViet_TrangThai CHECK (trang_thai IN (N'Bản nháp', N'Đã xuất bản', N'Ẩn')),
    ngay_tao        DATETIME      NOT NULL DEFAULT GETDATE(),
    ngay_cap_nhat   DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [13] DanhGia: Đánh giá sản phẩm
CREATE TABLE DanhGia (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham     INT           NOT NULL FOREIGN KEY REFERENCES SanPham(id) ON DELETE CASCADE,
    id_nguoi_dung   INT           NOT NULL FOREIGN KEY REFERENCES NguoiDung(id),
    so_sao          INT           NOT NULL CONSTRAINT CK_DanhGia_SoSao CHECK (so_sao BETWEEN 1 AND 5),
    noi_dung        NVARCHAR(MAX) NULL,
    ngay_viet       DATETIME      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT UQ_DanhGia_SP_User UNIQUE (id_san_pham, id_nguoi_dung)
);

-- [14] PhanHoiKhachHang: Liên hệ / Feedback
CREATE TABLE PhanHoiKhachHang (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung   INT           NULL     FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE SET NULL,
    ho_ten          NVARCHAR(255) NOT NULL,
    email           VARCHAR(255)  NOT NULL,
    tin_nhan        NVARCHAR(MAX) NOT NULL,
    so_sao          INT           NOT NULL DEFAULT 5 CONSTRAINT CK_PhanHoi_SoSao CHECK (so_sao BETWEEN 1 AND 5),
    ngay_gui        DATETIME      NOT NULL DEFAULT GETDATE(),
    trang_thai      NVARCHAR(50)  NOT NULL DEFAULT N'Chờ phản hồi'
                    CONSTRAINT CK_PhanHoi_TrangThai CHECK (trang_thai IN (N'Chờ phản hồi', N'Đã phản hồi')),
    phan_hoi_admin  NVARCHAR(MAX) NULL,
    ngay_phan_hoi   DATETIME      NULL
);

-- [15] ThongBao: Thông báo người dùng
CREATE TABLE ThongBao (
    id              INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung   INT           NOT NULL FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE CASCADE,
    tieu_de         NVARCHAR(255) NOT NULL,
    noi_dung        NVARCHAR(MAX) NOT NULL,
    loai            VARCHAR(50)   NOT NULL DEFAULT 'HeThong'
                    CONSTRAINT CK_ThongBao_Loai CHECK (loai IN ('DonHang', 'HeThong', 'KhuyenMai', 'PhanHoi')),
    da_doc          BIT           NOT NULL DEFAULT 0,
    ngay_tao        DATETIME      NOT NULL DEFAULT GETDATE()
);

-- [18] ThuChi: Sổ quỹ thu chi gắn kết đơn hàng & tài khoản thụ hưởng
CREATE TABLE ThuChi (
    id                      INT PRIMARY KEY IDENTITY(1,1),
    ma_giao_dich            VARCHAR(50)   NOT NULL UNIQUE,
    id_don_hang             INT           NULL     FOREIGN KEY REFERENCES DonHang(id),
    id_tai_khoan_thu_huong  INT           NULL     FOREIGN KEY REFERENCES TaiKhoanThuHuong(id),
    loai                    NVARCHAR(10)  NOT NULL CONSTRAINT CK_ThuChi_Loai CHECK (loai IN (N'Thu', N'Chi')),
    danh_muc                NVARCHAR(100) NOT NULL DEFAULT N'Khác',
    mo_ta                   NVARCHAR(255) NOT NULL,
    so_tien                 DECIMAL(18,2) NOT NULL CONSTRAINT CK_ThuChi_SoTien CHECK (so_tien > 0),
    ngay_giao_dich          DATE          NOT NULL,
    ghi_chu                 NVARCHAR(MAX) NULL,
    ngay_tao                DATETIME      NOT NULL DEFAULT GETDATE()
);
GO

/* ===========================================================
   BƯỚC 4: TẠO INDEXES & FILTERED UNIQUE INDEXES (HIỆU NĂNG + TOÀN VẸN)
   =========================================================== */

-- Đảm bảo mỗi user chỉ liên kết tối đa 1 hồ sơ chuyên gia
CREATE UNIQUE INDEX UX_ChuyenGia_NguoiDung
    ON ChuyenGia(id_nguoi_dung) WHERE id_nguoi_dung IS NOT NULL;

-- Đảm bảo mỗi user chỉ có tối đa 1 địa chỉ mặc định
CREATE UNIQUE INDEX UX_DiaChiNguoiDung_MacDinh
    ON DiaChiNguoiDung(id_nguoi_dung) WHERE la_mac_dinh = 1;

-- Đảm bảo mỗi sản phẩm chỉ có tối đa 1 ảnh chính
CREATE UNIQUE INDEX UX_AnhSanPham_AnhChinh
    ON AnhSanPham(id_san_pham) WHERE la_anh_chinh = 1;

-- Đảm bảo chỉ có tối đa 1 tài khoản ngân hàng mặc định
CREATE UNIQUE INDEX UX_TaiKhoanThuHuong_MacDinh
    ON TaiKhoanThuHuong(la_mac_dinh) WHERE la_mac_dinh = 1;

-- Chống ghi trùng 2 phiếu Thu cho cùng 1 đơn hàng
CREATE UNIQUE INDEX UX_ThuChi_DonHang_Thu
    ON ThuChi(id_don_hang) WHERE id_don_hang IS NOT NULL AND loai = N'Thu';

-- Đảm bảo mã PayOS không trùng (nếu có)
CREATE UNIQUE INDEX UX_DonHang_PayOSOrderCode
    ON DonHang(payos_order_code) WHERE payos_order_code IS NOT NULL;

-- Non-Clustered Indexes tăng tốc truy vấn & JOIN
CREATE INDEX IX_SanPham_DanhMuc_TrangThai ON SanPham(id_danh_muc, trang_thai, da_xoa);
CREATE INDEX IX_AnhSanPham_SanPham        ON AnhSanPham(id_san_pham, la_anh_chinh);
CREATE INDEX IX_DonHang_NguoiDung_NgayDat ON DonHang(id_nguoi_dung, ngay_dat DESC);
CREATE INDEX IX_DonHang_TrangThai         ON DonHang(trang_thai_don_hang, ngay_dat DESC);
CREATE INDEX IX_ChiTietDonHang_DonHang    ON ChiTietDonHang(id_don_hang);
CREATE INDEX IX_ChiTietDonHang_SanPham    ON ChiTietDonHang(id_san_pham);
CREATE INDEX IX_LichSuKho_SanPham_Ngay    ON LichSuKho(id_san_pham, ngay_tao DESC);
CREATE INDEX IX_DanhGia_SanPham           ON DanhGia(id_san_pham, ngay_viet DESC);
CREATE INDEX IX_ThongBao_User_DaDoc       ON ThongBao(id_nguoi_dung, da_doc, ngay_tao DESC);
CREATE INDEX IX_ThuChi_Ngay_Loai          ON ThuChi(ngay_giao_dich DESC, loai);
CREATE INDEX IX_BaiViet_DanhMuc_TrangThai ON BaiViet(id_danh_muc, trang_thai, ngay_tao DESC);
GO
```

---

## 6. SQL Script Chèn Dữ Liệu Khởi Tạo (Seed Data V2)

> Mật khẩu mặc định của các tài khoản mẫu: **`admin123`**

```sql
USE AetherPlant;
GO

-- 1. Danh mục sản phẩm
SET IDENTITY_INSERT DanhMuc ON;
INSERT INTO DanhMuc (id, ten_danh_muc, duong_dan_seo) VALUES 
(1, N'Cây Trong Nhà',      'cay-trong-nha'),
(2, N'Cây Ngoài Trời',     'cay-ngoai-troi'),
(3, N'Sen Đá & Xương Rồng', 'sen-da-xuong-rong'),
(4, N'Chăm Sóc Cây',       'cham-soc-cay'),
(5, N'Chậu & Bình Hoa',    'chau-binh-hoa'),
(6, N'Hạt Giống & Củ',     'hat-giong-cu');
SET IDENTITY_INSERT DanhMuc OFF;

-- 2. Tài khoản Admin & Khách hàng mẫu (mật khẩu: admin123)
INSERT INTO NguoiDung (email, mat_khau_hash, ho_ten, so_dien_thoai, vai_tro) VALUES 
('admin@aether.com',    '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Quản trị viên',    '0900000001', N'Admin Tổng'),
('admin@aether.vn',     '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Quản trị viên',    '0900000002', N'Admin Tổng'),
('khachhang@gmail.com', '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Nguyễn Văn Khách', '0912345678', N'Khách hàng');

-- 3. Địa chỉ mặc định cho khách hàng mẫu
INSERT INTO DiaChiNguoiDung (id_nguoi_dung, ho_ten, so_dien_thoai, dia_chi, la_mac_dinh)
SELECT id, ho_ten, ISNULL(so_dien_thoai, '0912345678'), N'789 Đường Láng, Đống Đa, Hà Nội', 1
FROM NguoiDung WHERE email = 'khachhang@gmail.com';

-- 4. Danh mục Blog
INSERT INTO DanhMucBlog (ten) VALUES 
(N'Hướng dẫn chăm sóc'),
(N'Xu hướng trang trí'),
(N'Kiến thức cây cảnh');

-- 5. Tài khoản thụ hưởng mặc định (VietQR / PayOS)
INSERT INTO TaiKhoanThuHuong (ten_ngan_hang, so_tai_khoan, chu_tai_khoan, la_mac_dinh, trang_thai) VALUES 
(N'MB Bank', '0366448294', N'Aether Shop', 1, 1);

-- 6. Chuyên gia tư vấn
INSERT INTO ChuyenGia (ho_ten, vai_tro, hinh_anh, mo_ta, kinh_nghiem, chuyen_mon, email, social_fb) VALUES 
(N'TS. Nguyễn Văn Thảo', N'Chuyên gia Thực vật học', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', N'Hơn 15 năm nghiên cứu về các loài cây nhiệt đới và hệ sinh thái đô thị.', N'15 Năm', N'Thực vật học, Hệ sinh thái', 'thao.nguyen@aether.vn', 'fb.com/drthao.plant'),
(N'ThS. Lê Thị Mai',     N'Nghệ nhân Bonsai',        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', N'Chuyên gia về nghệ thuật Bonsai Nhật Bản và tạo dáng cây cảnh nghệ thuật.', N'10 Năm', N'Bonsai, Cây cảnh nghệ thuật', 'mai.le@aether.vn', 'fb.com/maibonsai'),
(N'KTS. Trần Hoàng Nam', N'Kiến trúc sư Cảnh quan',  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', N'Thiết kế giải pháp không gian xanh cho căn hộ chung cư và văn phòng hiện đại.', N'8 Năm', N'Thiết kế cảnh quan, Urban Jungle', 'nam.tran@aether.vn', 'fb.com/namlandscape');

-- 7. Voucher mẫu
INSERT INTO Vouchers (ma_voucher, mo_ta, loai_giam_gia, gia_tri, gia_tri_don_hang_toi_thieu, giam_toi_da, so_luong, ngay_ket_thuc, trang_thai) VALUES
('AETHER10',   N'Giảm 10% tối đa 50.000đ cho đơn từ 200.000đ', 'PhanTram', 10,    200000, 50000, 100, DATEADD(MONTH, 6, GETDATE()), 1),
('FREESHIP30', N'Giảm thẳng 30.000đ cho đơn từ 300.000đ',      'TienMat',  30000, 300000, 30000, 50,  DATEADD(MONTH, 6, GETDATE()), 1);

-- 8. Sản phẩm mẫu + Ảnh chính + Nhật ký nhập kho ban đầu
INSERT INTO SanPham (ten_san_pham, duong_dan_seo, ma_sku, id_danh_muc, gia_ban, gia_nhap, so_luong_kho, so_luong_toi_thieu, nhan_san_pham, chat_lieu_chau, don_vi, mo_ta, huong_dan_cham_soc, ngay_nhap_cuoi) VALUES
(N'Monstera Deliciosa', 'monstera-deliciosa', 'IN-001',  1, 450000, 250000, 30, 5, N'Bán chạy', N'Chậu gốm',      N'Chậu', N'Lá xẻ quý phái, phong cách Urban Jungle.',       N'Tưới khi đất khô, ưa bóng râm.', GETDATE()),
(N'Kim Tiền Lộc',       'kim-tien-loc',       'IN-002',  1, 220000, 120000, 45, 5, N'Phổ biến', N'Chậu sứ trắng', N'Chậu', N'Thân vươn cao, lá xanh mướt tượng trưng tài lộc.', N'Ít tưới nước, chịu máy lạnh tốt.', GETDATE()),
(N'Lưỡi Hổ Thái',       'luoi-ho-thai',       'IN-003',  1, 180000, 95000,  50, 5, N'Mới',      N'Chậu đá mài',   N'Chậu', N'Cây lọc khí cực tốt, phù hợp phòng ngủ.',         N'1 tuần tưới 1 lần.', GETDATE()),
(N'Hoa Giấy Ngũ Sắc',   'hoa-giay-ngu-sac',   'OUT-001', 2, 650000, 380000, 15, 5, N'Bán chạy', N'Chậu gốm lớn',  N'Cây',  N'Hoa nở nhiều màu, rực rỡ dưới nắng.',            N'Tưới hàng ngày, cắt tỉa cành.', GETDATE()),
(N'Sen Đá Nâu',         'sen-da-nau',         'SUC-001', 3, 45000,  22000,  80, 10, N'Bán chạy', N'Chậu đất nung', N'Chậu', N'Màu nâu trầm đặc trưng, cánh dày khỏe.',          N'Phơi nắng sáng, tưới vào gốc.', GETDATE()),
(N'Chậu Đá Mài Tròn',   'chau-da-mai-tron',   'POT-001', 5, 250000, 140000, 25, 5, N'Phổ biến', N'Đá mài',        N'Chiếc', N'Vẻ ngoài thô mộc, sang trọng, bền bỉ.',          N'Phù hợp cây to văn phòng.', GETDATE());

INSERT INTO AnhSanPham (id_san_pham, duong_dan_anh, la_anh_chinh)
SELECT id,
    CASE ma_sku
        WHEN 'IN-001'  THEN 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'
        WHEN 'IN-002'  THEN 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=800'
        WHEN 'IN-003'  THEN 'https://images.unsplash.com/photo-1599598477150-13f898305f0a?w=800'
        WHEN 'OUT-001' THEN 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=800'
        WHEN 'SUC-001' THEN 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800'
        ELSE                'https://images.unsplash.com/photo-1491147334573-44cbb4602074?w=800'
    END,
    1
FROM SanPham;

-- Ghi nhật ký nhập kho khởi tạo vào LichSuKho
INSERT INTO LichSuKho (id_san_pham, id_nguoi_thuc_hien, loai_giao_dich, so_luong_thay_doi, ton_truoc, ton_sau, gia_nhap_don_vi, ghi_chu)
SELECT id, 1, N'Nhập kho', so_luong_kho, 0, so_luong_kho, gia_nhap, N'Nhập tồn kho khởi tạo hệ thống'
FROM SanPham;
GO
```

---

## 7. Truy Vấn Kiểm Tra Sau Khi Chạy

```sql
USE AetherPlant;
GO

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;
GO
```

---

## 8. Lưu Ý Khi Đồng Bộ Backend Với Schema V2

Nếu bạn chạy `AetherPlant_V2.sql` lên SQL Server, cần cập nhật lại tên các cột đã chuẩn hóa trong `backend/routes/`:
- `NguoiDung`: bỏ check `la_admin`, thay bằng `vai_tro IN (N'Admin', N'Admin Tổng')`; đọc/ghi địa chỉ từ `DiaChiNguoiDung` thay vì `NguoiDung.dia_chi`.
- `DiaChiNguoiDung`: `user_id` → `id_nguoi_dung`, `is_default` → `la_mac_dinh`.
- `TaiKhoanThuHuong`: `is_mac_dinh` → `la_mac_dinh`.
- `DonHang`: `PayOSOrderCode` → `payos_order_code`, `PayOSCheckoutUrl` → `payos_checkout_url`, `PayOSQrCode` → `payos_qr_code`, `PaymentStatus` → `trang_thai_thanh_toan`, `PaymentDate` → `ngay_thanh_toan`; truyền thêm `ten_nguoi_nhan`, `sdt_nguoi_nhan`, `id_voucher`, `tien_giam_gia`, `phi_van_chuyen`.
- `ThuChi`: truyền thêm `id_don_hang` khi tạo phiếu Thu từ đơn hàng.
