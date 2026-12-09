const crypto = require('crypto')

let ephemeralDevSecret = null

/**
 * Lấy JWT_SECRET từ biến môi trường.
 * Trong production bắt buộc phải cấu hình JWT_SECRET đủ mạnh (tối thiểu 32 ký tự).
 * Trong development nếu chưa cấu hình sẽ tạo secret ngẫu nhiên theo phiên chạy (không hardcode).
 */
function getJwtSecret() {
  const envSecret = process.env.JWT_SECRET && process.env.JWT_SECRET.trim()
  if (envSecret && envSecret.length >= 32) {
    return envSecret
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET chưa được cấu hình hoặc ngắn hơn 32 ký tự trong môi trường production!')
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex')
    console.warn('⚠️ [Security] JWT_SECRET chưa được cấu hình trong .env. Đang dùng secret ngẫu nhiên tạm thời cho phiên dev.')
  }
  return ephemeralDevSecret
}

/**
 * Kiểm tra chính sách mật khẩu mạnh:
 * - Độ dài > 12 ký tự (tối thiểu 13 ký tự)
 * - Có chữ hoa, chữ thường, chữ số và ký tự đặc biệt
 */
function validateStrongPassword(password) {
  if (typeof password !== 'string' || password.length <= 12) {
    return {
      valid: false,
      message: 'Mật khẩu phải có độ dài hơn 12 ký tự (tối thiểu 13 ký tự)!',
    }
  }
  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      message: 'Mật khẩu phải chứa ít nhất 1 chữ cái viết hoa (A-Z)!',
    }
  }
  if (!/[a-z]/.test(password)) {
    return {
      valid: false,
      message: 'Mật khẩu phải chứa ít nhất 1 chữ cái viết thường (a-z)!',
    }
  }
  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Mật khẩu phải chứa ít nhất 1 chữ số (0-9)!',
    }
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (ví dụ: !@#$%^&*)!',
    }
  }
  return { valid: true }
}

const PASSWORD_MAX_AGE_DAYS = 90
const PASSWORD_HISTORY_LIMIT = 5

function isPasswordExpired(lastChangedAt) {
  if (!lastChangedAt) return true
  const changedDate = new Date(lastChangedAt)
  if (Number.isNaN(changedDate.getTime())) return true
  const diffDays = (Date.now() - changedDate.getTime()) / (1000 * 60 * 60 * 24)
  return diffDays >= PASSWORD_MAX_AGE_DAYS
}

function getPasswordAgeDays(lastChangedAt) {
  if (!lastChangedAt) return null
  const changedDate = new Date(lastChangedAt)
  if (Number.isNaN(changedDate.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - changedDate.getTime()) / (1000 * 60 * 60 * 24)))
}

// ─── Base32 & TOTP (RFC 6238) dùng crypto thuần của Node.js ───
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(buffer) {
  let bits = 0
  let value = 0
  let output = ''
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i]
    bits += 8
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  }
  return output
}

function base32Decode(str) {
  const clean = String(str).toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const bytes = []
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i])
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return Buffer.from(bytes)
}

function generateTotpSecret() {
  return base32Encode(crypto.randomBytes(20))
}

function generateTotpCode(secret, timeStep = 30, offsetSteps = 0) {
  const key = base32Decode(secret)
  const counter = Math.floor(Date.now() / 1000 / timeStep) + offsetSteps
  const buf = Buffer.alloc(8)
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0)
  buf.writeUInt32BE(counter >>> 0, 4)

  const hmac = crypto.createHmac('sha1', key).update(buf).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  return String(code % 1000000).padStart(6, '0')
}

function verifyTotpCode(secret, token) {
  if (!secret || !token) return false
  const cleanToken = String(token).trim()
  if (!/^\d{6}$/.test(cleanToken)) return false
  for (let offset = -1; offset <= 1; offset++) {
    if (generateTotpCode(secret, 30, offset) === cleanToken) {
      return true
    }
  }
  return false
}

function buildOtpAuthUrl(email, secret, issuer = 'AetherPlantAdmin') {
  const label = encodeURIComponent(`${issuer}:${email}`)
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`
}

function generateEmailOtp() {
  return String(crypto.randomInt(100000, 1000000))
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp).trim()).digest('hex')
}

module.exports = {
  getJwtSecret,
  validateStrongPassword,
  PASSWORD_MAX_AGE_DAYS,
  PASSWORD_HISTORY_LIMIT,
  isPasswordExpired,
  getPasswordAgeDays,
  generateTotpSecret,
  verifyTotpCode,
  buildOtpAuthUrl,
  generateEmailOtp,
  hashOtp,
}
