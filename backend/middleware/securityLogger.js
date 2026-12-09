const fs = require('fs')
const path = require('path')

const LOG_DIR = path.resolve(__dirname, '../logs')
const ACCESS_LOG = path.join(LOG_DIR, 'access.log')
const SECURITY_LOG = path.join(LOG_DIR, 'security.log')

// Giới hạn kích thước mỗi file log (5MB) để tránh đầy ổ đĩa
const MAX_LOG_BYTES = 5 * 1024 * 1024

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true })
  }
}

function rotateIfNeeded(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath)
      if (stats.size >= MAX_LOG_BYTES) {
        const backupPath = `${filePath}.${Date.now()}.bak`
        fs.renameSync(filePath, backupPath)
      }
    }
  } catch {
    // Bỏ qua lỗi xoay log để không làm gián đoạn request
  }
}

function appendJsonLine(filePath, entry) {
  try {
    ensureLogDir()
    rotateIfNeeded(filePath)
    fs.appendFile(filePath, `${JSON.stringify(entry)}\n`, 'utf8', () => {})
  } catch {
    // Bỏ qua lỗi ghi log
  }
}

/**
 * Lấy IP thực của client (hỗ trợ Cloudflare CF-Connecting-IP & Reverse Proxy).
 */
function getClientIp(req) {
  const cfIp = req.headers['cf-connecting-ip']
  if (typeof cfIp === 'string' && cfIp.trim()) {
    return cfIp.trim()
  }
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

/**
 * Middleware ghi log truy cập HTTP và cảnh báo sự kiện bảo mật (401, 403, 429, 500, auth).
 */
function securityLogger(req, res, next) {
  const startTime = Date.now()

  res.on('finish', () => {
    const durationMs = Date.now() - startTime
    const status = res.statusCode
    const ip = getClientIp(req)
    const entry = {
      timestamp: new Date().toISOString(),
      ip,
      cfRay: req.headers['cf-ray'] || null,
      method: req.method,
      path: req.originalUrl || req.url,
      status,
      durationMs,
      userId: req.user?.id || null,
      userRole: req.user?.vai_tro || null,
      userAgent: req.headers['user-agent'] || '',
    }

    appendJsonLine(ACCESS_LOG, entry)

    const isAuthEndpoint = entry.path.startsWith('/api/auth/login') || entry.path.startsWith('/api/auth/register')
    const isSecurityStatus = status === 401 || status === 403 || status === 429 || status >= 500

    if (isSecurityStatus || isAuthEndpoint) {
      let eventType = 'INFO'
      if (status === 429) eventType = 'RATE_LIMIT_OR_DDOS'
      else if (status === 401 || status === 403) eventType = 'AUTH_OR_ACCESS_DENIED'
      else if (status >= 500) eventType = 'SERVER_ERROR'
      else if (isAuthEndpoint) eventType = 'AUTH_ATTEMPT'

      appendJsonLine(SECURITY_LOG, { ...entry, eventType })
    }
  })

  next()
}

module.exports = { securityLogger, getClientIp }
