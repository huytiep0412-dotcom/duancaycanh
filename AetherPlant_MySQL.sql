-- ===========================================================
-- FILE: AetherPlant_MySQL.sql
-- MÔ TẢ: Toàn bộ cấu trúc Database Aether Plant Shop cho MySQL / MariaDB (XAMPP)
-- CHARSET: utf8mb4_unicode_ci (hỗ trợ đầy đủ tiếng Việt & emoji)
-- ===========================================================

CREATE DATABASE IF NOT EXISTS `AetherPlant`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `AetherPlant`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `ChiTietDonHang`;
DROP TABLE IF EXISTS `DanhGia`;
DROP TABLE IF EXISTS `BaiViet`;
DROP TABLE IF EXISTS `ThongBao`;
DROP TABLE IF EXISTS `PhanHoiKhachHang`;
DROP TABLE IF EXISTS `DonHang`;
DROP TABLE IF EXISTS `AnhSanPham`;
DROP TABLE IF EXISTS `SanPham`;
DROP TABLE IF EXISTS `DanhMucBlog`;
DROP TABLE IF EXISTS `DanhMuc`;
DROP TABLE IF EXISTS `DiaChiNguoiDung`;
DROP TABLE IF EXISTS `NguoiDung`;
DROP TABLE IF EXISTS `Vouchers`;
DROP TABLE IF EXISTS `ChuyenGia`;
DROP TABLE IF EXISTS `TaiKhoanThuHuong`;
DROP TABLE IF EXISTS `ThuChi`;

SET FOREIGN_KEY_CHECKS = 1;

-- [1] NguoiDung
CREATE TABLE `NguoiDung` (
  `id`             INT AUTO_INCREMENT PRIMARY KEY,
  `email`          VARCHAR(255) NOT NULL UNIQUE,
  `mat_khau_hash`  VARCHAR(255) NOT NULL,
  `ho_ten`         VARCHAR(255) NOT NULL,
  `so_dien_thoai`  VARCHAR(20)  NULL,
  `vai_tro`        VARCHAR(50)  DEFAULT 'Khách hàng',
  `la_admin`       TINYINT(1)   DEFAULT 0,
  `anh_dai_dien`   VARCHAR(500) NULL,
  `dang_hoat_dong` TINYINT(1)   DEFAULT 1,
  `dia_chi`        VARCHAR(500) NULL,
  `so_cccd`        VARCHAR(20)  NULL,
  `ngay_sinh`      DATE         NULL,
  `gioi_tinh`      VARCHAR(10)  NULL,
  `que_quan`       VARCHAR(500) NULL,
  `ngay_tao`       DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [2] DiaChiNguoiDung
CREATE TABLE `DiaChiNguoiDung` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `user_id`       INT          NOT NULL,
  `ho_ten`        VARCHAR(255) NOT NULL,
  `so_dien_thoai` VARCHAR(20)  NOT NULL,
  `dia_chi`       VARCHAR(500) NOT NULL,
  `is_default`    TINYINT(1)   DEFAULT 0,
  `ngay_tao`      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `FK_DiaChi_NguoiDung` FOREIGN KEY (`user_id`) REFERENCES `NguoiDung`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [3] DanhMuc
CREATE TABLE `DanhMuc` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `ten_danh_muc`  VARCHAR(255) NOT NULL,
  `duong_dan_seo` VARCHAR(255) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [4] SanPham
CREATE TABLE `SanPham` (
  `id`                 INT AUTO_INCREMENT PRIMARY KEY,
  `ten_san_pham`       VARCHAR(255)   NOT NULL,
  `duong_dan_seo`      VARCHAR(255)   NOT NULL UNIQUE,
  `ma_sku`             VARCHAR(50)    NOT NULL UNIQUE,
  `id_danh_muc`        INT            NULL,
  `gia_ban`            DECIMAL(18,2)  NOT NULL,
  `gia_cu`             DECIMAL(18,2)  NULL,
  `gia_nhap`           DECIMAL(18,2)  DEFAULT 0,
  `so_luong_kho`       INT            DEFAULT 0,
  `so_luong_toi_thieu` INT            DEFAULT 5,
  `trang_thai`         VARCHAR(50)    DEFAULT 'Đang bán',
  `nhan_san_pham`      VARCHAR(50)    NULL,
  `chat_lieu_chau`     VARCHAR(100)   NULL,
  `don_vi`             VARCHAR(50)    DEFAULT 'Chậu',
  `mo_ta`              LONGTEXT       NULL,
  `huong_dan_cham_soc` LONGTEXT       NULL,
  `diem_danh_gia_tb`   DOUBLE         DEFAULT 0,
  `tong_luot_danh_gia` INT            DEFAULT 0,
  `ngay_nhap_cuoi`     DATETIME       NULL,
  `ngay_tao`           DATETIME       DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat`      DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `FK_SanPham_DanhMuc` FOREIGN KEY (`id_danh_muc`) REFERENCES `DanhMuc`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [5] AnhSanPham
CREATE TABLE `AnhSanPham` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `id_san_pham`   INT          NOT NULL,
  `duong_dan_anh` VARCHAR(500) NOT NULL,
  `la_anh_chinh`  TINYINT(1)   DEFAULT 0,
  CONSTRAINT `FK_AnhSanPham_SanPham` FOREIGN KEY (`id_san_pham`) REFERENCES `SanPham`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [6] DonHang
CREATE TABLE `DonHang` (
  `id`                     INT AUTO_INCREMENT PRIMARY KEY,
  `id_nguoi_dung`          INT           NULL,
  `tong_tien_hang`         DECIMAL(18,2) NOT NULL,
  `dia_chi_giao_hang`      VARCHAR(500)  NOT NULL,
  `phuong_thuc_thanh_toan` VARCHAR(50)   DEFAULT 'COD',
  `trang_thai_don_hang`    VARCHAR(50)   DEFAULT 'Chờ xác nhận',
  `PayOSOrderCode`         BIGINT        NULL,
  `PayOSCheckoutUrl`       VARCHAR(500)  NULL,
  `PayOSQrCode`            LONGTEXT      NULL,
  `PaymentStatus`          VARCHAR(50)   NULL,
  `PaymentDate`            DATETIME      NULL,
  `ngay_dat`               DATETIME      DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `FK_DonHang_NguoiDung` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `NguoiDung`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [7] ChiTietDonHang
CREATE TABLE `ChiTietDonHang` (
  `id`          INT AUTO_INCREMENT PRIMARY KEY,
  `id_don_hang` INT           NOT NULL,
  `id_san_pham` INT           NOT NULL,
  `so_luong`    INT           NOT NULL,
  `gia_don_vi`  DECIMAL(18,2) NOT NULL,
  CONSTRAINT `FK_CTDH_DonHang` FOREIGN KEY (`id_don_hang`) REFERENCES `DonHang`(`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_CTDH_SanPham` FOREIGN KEY (`id_san_pham`) REFERENCES `SanPham`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [8] DanhMucBlog
CREATE TABLE `DanhMucBlog` (
  `id`  INT AUTO_INCREMENT PRIMARY KEY,
  `ten` VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [9] BaiViet
CREATE TABLE `BaiViet` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `ma_bai_viet`   VARCHAR(50)  NULL UNIQUE,
  `tieu_de`       VARCHAR(500) NOT NULL,
  `duong_dan_seo` VARCHAR(500) NOT NULL UNIQUE,
  `id_danh_muc`   INT          NULL,
  `id_tac_gia`    INT          NULL,
  `tom_tat`       LONGTEXT     NULL,
  `noi_dung`      LONGTEXT     NULL,
  `anh_bia`       VARCHAR(500) NULL,
  `trang_thai`    VARCHAR(50)  DEFAULT 'Bản nháp',
  `ngay_tao`      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `FK_BaiViet_DanhMucBlog` FOREIGN KEY (`id_danh_muc`) REFERENCES `DanhMucBlog`(`id`),
  CONSTRAINT `FK_BaiViet_NguoiDung`   FOREIGN KEY (`id_tac_gia`)  REFERENCES `NguoiDung`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [10] DanhGia
CREATE TABLE `DanhGia` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `id_san_pham`   INT      NOT NULL,
  `id_nguoi_dung` INT      NOT NULL,
  `so_sao`        INT      CHECK (`so_sao` BETWEEN 1 AND 5),
  `noi_dung`      LONGTEXT NULL,
  `ngay_viet`     DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `FK_DanhGia_SanPham`   FOREIGN KEY (`id_san_pham`)   REFERENCES `SanPham`(`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_DanhGia_NguoiDung` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `NguoiDung`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [11] PhanHoiKhachHang
CREATE TABLE `PhanHoiKhachHang` (
  `id`             INT AUTO_INCREMENT PRIMARY KEY,
  `ho_ten`         VARCHAR(255) NOT NULL,
  `email`          VARCHAR(255) NOT NULL,
  `tin_nhan`       LONGTEXT     NOT NULL,
  `so_sao`         INT          DEFAULT 5,
  `ngay_gui`       DATETIME     DEFAULT CURRENT_TIMESTAMP,
  `trang_thai`     VARCHAR(50)  DEFAULT 'Chờ phản hồi',
  `phan_hoi_admin` LONGTEXT     NULL,
  `ngay_phan_hoi`  DATETIME     NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [12] ThongBao
CREATE TABLE `ThongBao` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `id_nguoi_dung` INT          NOT NULL,
  `tieu_de`       VARCHAR(255) NOT NULL,
  `noi_dung`      LONGTEXT     NOT NULL,
  `loai`          VARCHAR(50)  DEFAULT 'HeThong',
  `da_doc`        TINYINT(1)   DEFAULT 0,
  `ngay_tao`      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `FK_ThongBao_NguoiDung` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `NguoiDung`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [13] Vouchers
CREATE TABLE `Vouchers` (
  `id`                         INT AUTO_INCREMENT PRIMARY KEY,
  `ma_voucher`                 VARCHAR(50)   NOT NULL UNIQUE,
  `mo_ta`                      VARCHAR(255)  NULL,
  `loai_giam_gia`              VARCHAR(50)   DEFAULT 'PhanTram',
  `gia_tri`                    DECIMAL(18,2) NOT NULL,
  `gia_tri_don_hang_toi_thieu` DECIMAL(18,2) DEFAULT 0,
  `giam_toi_da`                DECIMAL(18,2) NULL,
  `so_luong`                   INT           DEFAULT 0,
  `ngay_bat_dau`               DATETIME      DEFAULT CURRENT_TIMESTAMP,
  `ngay_ket_thuc`              DATETIME      NULL,
  `trang_thai`                 TINYINT(1)    DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [14] ChuyenGia
CREATE TABLE `ChuyenGia` (
  `id`          INT AUTO_INCREMENT PRIMARY KEY,
  `ho_ten`      VARCHAR(255) NOT NULL,
  `vai_tro`     VARCHAR(100) NULL,
  `hinh_anh`    VARCHAR(500) NULL,
  `mo_ta`       LONGTEXT     NULL,
  `kinh_nghiem` VARCHAR(100) NULL,
  `chuyen_mon`  VARCHAR(255) NULL,
  `email`       VARCHAR(255) NULL,
  `social_fb`   VARCHAR(255) NULL,
  `social_ig`   VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [15] TaiKhoanThuHuong
CREATE TABLE `TaiKhoanThuHuong` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `ten_ngan_hang` VARCHAR(255) NOT NULL,
  `so_tai_khoan`  VARCHAR(50)  NOT NULL,
  `chu_tai_khoan` VARCHAR(255) NOT NULL,
  `is_mac_dinh`   TINYINT(1)   DEFAULT 0,
  `trang_thai`    TINYINT(1)   DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- [16] ThuChi
CREATE TABLE `ThuChi` (
  `id`             INT AUTO_INCREMENT PRIMARY KEY,
  `ma_giao_dich`   VARCHAR(50)   NOT NULL UNIQUE,
  `loai`           VARCHAR(50)   NOT NULL,
  `danh_muc`       VARCHAR(100)  DEFAULT 'Khác',
  `mo_ta`          VARCHAR(255)  NOT NULL,
  `so_tien`        DECIMAL(18,2) NOT NULL,
  `ngay_giao_dich` DATE          NOT NULL,
  `ghi_chu`        LONGTEXT      NULL,
  `ngay_tao`       DATETIME      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes tăng tốc truy vấn
CREATE INDEX `IX_SanPham_DanhMuc` ON `SanPham`(`id_danh_muc`, `trang_thai`);
CREATE INDEX `IX_AnhSanPham_SP`   ON `AnhSanPham`(`id_san_pham`, `la_anh_chinh`);
CREATE INDEX `IX_DonHang_User`    ON `DonHang`(`id_nguoi_dung`, `ngay_dat`);
CREATE INDEX `IX_CTDH_DonHang`    ON `ChiTietDonHang`(`id_don_hang`);
CREATE INDEX `IX_DanhGia_SP`      ON `DanhGia`(`id_san_pham`);
CREATE INDEX `IX_ThongBao_User`   ON `ThongBao`(`id_nguoi_dung`, `da_doc`, `ngay_tao`);
CREATE INDEX `IX_ThuChi_Ngay`     ON `ThuChi`(`ngay_giao_dich`, `loai`);
