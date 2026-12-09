# Chính sách Bảo mật & Quy trình Vận hành An toàn (Aether Plant Shop)

Tài liệu này quy định các tiêu chuẩn bảo mật, quy trình vận hành, sao lưu dữ liệu, giám sát và xử lý sự cố cho hệ thống **Aether Plant Shop**.

---

## 1. Quản lý Bí mật & Dữ liệu Nhạy cảm
* **Tuyệt đối không commit** tệp `.env`, khóa API (`GEMINI_API_KEY`, `PAYOS_*`, `JWT_SECRET`, `GMAIL_APP_PASSWORD`) hoặc thông tin kết nối cơ sở dữ liệu lên Git.
* Sử dụng biến môi trường riêng biệt cho từng môi trường (`local`, `staging`, `production` trên Vercel/Render).
* Xoay vòng (rotate) `JWT_SECRET`, mật khẩu DB và API key định kỳ mỗi **90 ngày** hoặc ngay lập tức khi nghi ngờ lộ lọt.

---

## 2. Phòng chống DDoS & Bảo vệ Tầng Biên (CDN/WAF)
* **Tầng ứng dụng (`backend/server.js`):**
  * Sử dụng `helmet` để thiết lập các HTTP Security Headers.
  * Sử dụng `express-rate-limit` đa tầng (120 req/phút toàn API, 10 req/15 phút cho đăng nhập/đăng ký, 15 req/phút cho AI/OCR, 10 req/5 phút cho đặt hàng/liên hệ).
  * Giới hạn payload JSON/form tối đa `1mb`.
* **Tầng mạng / Biên (Cloudflare):**
  * Trỏ domain production qua **Cloudflare Proxy** (bật đám mây cam) để ẩn IP gốc máy chủ.
  * Bật **Bot Fight Mode**, thiết lập **WAF Custom Rules** và **Rate Limiting Rules** tại Cloudflare Dashboard.
  * Kích hoạt **Under Attack Mode** khi phát hiện lưu lượng tấn công DDoS bất thường.

---

## 3. Kế hoạch Sao lưu & Phục hồi Dữ liệu (Backup & Recovery)
Áp dụng nguyên tắc **3-2-1** (3 bản sao, trên 2 loại lưu trữ khác nhau, ít nhất 1 bản ngoại tuyến/cloud):
* **Tự động hóa:**
  * Windows / Local: Chạy định kỳ `tools/backup-db.ps1` qua Task Scheduler (nén `.zip`, giữ 7 bản gần nhất, có thể đồng bộ sang thư mục thứ cấp `-SecondaryDir`).
  * Linux / VPS: Chạy `tools/backup-db.sh` qua `cron` mỗi ngày lúc 02:00 sáng (`0 2 * * *`).
  * GitHub Actions: Workflow `.github/workflows/db-backup.yml` hỗ trợ sao lưu định kỳ và lưu artifact 30 ngày khi cấu hình `DB_*` secrets.
* **Kiểm tra phục hồi (Restore Test):**
  * Định kỳ hằng tháng kiểm tra tính toàn vẹn bản sao lưu bằng `./tools/restore-db.sh <file_backup.sql.gz> AetherPlant_restore_test`.

---

## 4. Giám sát Log & Audit Bảo mật
* **Ghi log tập trung:** Middleware `backend/middleware/securityLogger.js` ghi lại toàn bộ HTTP request vào `backend/logs/access.log` và các sự kiện bất thường (`401`, `403`, `429`, `5xx`, `auth`) vào `backend/logs/security.log` (tự động xoay vòng khi vượt quá 5MB).
* **Audit & Kiểm thử định kỳ:**
  * Hàng tuần: Kiểm tra lỗ hổng thư viện qua `.github/workflows/security-audit.yml` (`npm audit`) và PR từ `.github/dependabot.yml`.
  * Hàng quý: Rà soát quyền tài khoản Admin, kiểm tra log bảo mật và chạy quét lỗ hổng tự động (ví dụ OWASP ZAP) trên môi trường staging.

---

## 5. Quy trình Xử lý Sự cố Bảo mật (Incident Response)
Khi phát hiện hoặc nghi ngờ sự cố (lộ API key, tấn công brute-force/DDoS, truy cập trái phép):
1. **Phát hiện & Cô lập:** Kiểm tra `backend/logs/security.log` / Cloudflare Analytics; tạm khóa tài khoản bị xâm nhập hoặc bật Cloudflare Under Attack Mode.
2. **Thu hồi & Vá lỗi:** Thu hồi ngay các token/API key bị ảnh hưởng, đổi mật khẩu quản trị, vá lỗ hổng mã nguồn và kiểm tra toàn vẹn dữ liệu DB từ bản backup gần nhất.
3. **Thông báo & Rút kinh nghiệm:** Thông báo cho quản trị viên trưởng/người dùng bị ảnh hưởng (nếu có rò rỉ dữ liệu cá nhân) và cập nhật quy trình phòng ngừa.

---

## 6. Nâng cao Nhận thức Bảo mật
* Toàn bộ thành viên vận hành/phát triển phải tuân thủ nguyên tắc **Least Privilege** (chỉ cấp quyền tối thiểu cần thiết).
* Cập nhật kiến thức định kỳ hằng quý về phòng chống Phishing, SQL Injection, XSS và quản lý thông tin đăng nhập an toàn.
* Liên hệ báo cáo lỗ hổng bảo mật: `security@aetherplant.vn` (hoặc qua trang `/contact`).
