const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const { securityLogger } = require('./middleware/securityLogger')
require('dotenv').config()
const { ensureSecuritySchema } = require('./utils/securityMigration')
const { wafMiddleware } = require('./middleware/wafMiddleware')

const app = express()
const PORT = process.env.PORT || 5000

// ─── Tin tưởng Reverse Proxy (Render / Cloudflare) để lấy đúng IP thật ───
app.set('trust proxy', 1)
app.use(securityLogger)

// ─── Security Headers (ẩn X-Powered-By, chống XSS/clickjacking/sniffing) ───
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}))

// ─── CORS chặt chẽ (chỉ cho phép domain dự án & local) ───
const ALLOWED_ORIGINS = [
  'https://duancaycanh.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
]

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      ALLOWED_ORIGINS.includes(origin) ||
      /^https:\/\/duancaycanh-[a-z0-9-]+\.vercel\.app$/.test(origin)
    ) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
}))

// ─── Giới hạn kích thước payload chống tấn công tràn RAM ───
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))

// ─── Tường lửa ứng dụng web (WAF), Sanitize & Security Logging ───
app.use(wafMiddleware)

// ─── Chống DDoS / Spam bằng Rate Limiting đa tầng ───
const createLimiter = (windowMs, max, message, skip) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: message,
      message,
    })
  },
})

// 1. Giới hạn chung toàn bộ API: 120 request / phút / IP (bỏ qua webhook thanh toán PayOS)
const globalLimiter = createLimiter(
  60 * 1000,
  120,
  'Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút!',
  (req) => req.path === '/don-hang/payment-webhook'
)

// 2. Giới hạn đăng nhập / đăng ký: 20 lần / 15 phút / IP (kết hợp reCAPTCHA sau 5 lần sai)
const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  'Quá nhiều lần đăng nhập/đăng ký. Vui lòng thử lại sau 15 phút!'
)

// 3. Giới hạn AI (Chatbot & OCR): 15 request / phút / IP (bảo vệ quota Gemini API)
const aiLimiter = createLimiter(
  60 * 1000,
  15,
  'Bạn đang hỏi AI quá nhanh. Vui lòng đợi 1 phút rồi thử lại!'
)

// 4. Giới hạn đặt hàng & liên hệ: 10 lần / 5 phút / IP (chống spam đơn ảo / feedback)
const actionLimiter = createLimiter(
  5 * 60 * 1000,
  10,
  'Thao tác quá nhanh. Vui lòng thử lại sau ít phút!'
)

app.use('/api', globalLimiter)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/google', authLimiter)
app.use('/api/auth/register', authLimiter)
app.use('/api/auth/verify-2fa', authLimiter)
app.use('/api/auth/change-password', authLimiter)
app.use('/api/chatbot', aiLimiter)
app.use('/api/ocr', aiLimiter)
app.use('/api/don-hang/checkout', actionLimiter)
app.post('/api/contact', actionLimiter)

// ─── Routes ───
app.use('/api/auth',          require('./routes/auth'))
app.use('/api/san-pham',      require('./routes/sanPham'))
app.use('/api/danh-muc',      require('./routes/danhMuc'))
app.use('/api/chatbot',       require('./routes/chatbot'))
app.use('/api/don-hang',      require('./routes/donHang'))
app.use('/api/nguoi-dung',    require('./routes/nguoiDung'))
app.use('/api/danh-gia',      require('./routes/danhGia'))
app.use('/api/bai-viet',      require('./routes/baiViet'))
app.use('/api/kho',           require('./routes/kho'))
app.use('/api/ocr',           require('./routes/ocr'))
app.use('/api/thong-ke',      require('./routes/thongKe'))
app.use('/api/contact',       require('./routes/contact'))
app.use('/api/experts',       require('./routes/experts'))
app.use('/api/notifications', require('./routes/notifications'))
app.use('/api/thu-chi',       require('./routes/thuChi'))

// ─── Health check ───
app.get('/', (req, res) => {
  res.json({ message: '🌿 Aether API đang chạy!', version: '1.0.0' })
})

// ─── Xử lý lỗi chung (không lộ stack trace ra ngoài) ───
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large' || err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ success: false, message: 'Dữ liệu/tệp gửi lên vượt quá giới hạn cho phép!' })
  }
  if (err.message && err.message.includes('Chỉ chấp nhận ảnh')) {
    return res.status(400).json({ success: false, message: err.message })
  }
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, message: 'Origin không được phép truy cập!' })
  }
  console.error('[Server Error]:', err.message)
  res.status(500).json({ success: false, message: 'Lỗi máy chủ!' })
})

// ─── Start ───
ensureSecuritySchema().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server chạy tại http://localhost:${PORT}`)
  })
})
