const fs = require('fs')
const path = require('path')
const { getClientIp } = require('../utils/auditLogger')

const LOG_DIR = path.resolve(__dirname, '../logs')
const SECURITY_LOG_FILE = path.join(LOG_DIR, 'security.log')

// Theo dõi IP vi phạm WAF tạm thời (5 lần vi phạm -> chặn 15 phút)
const violationMap = new Map()
const MAX_VIOLATIONS = 5
const BAN_DURATION_MS = 15 * 60 * 1000

const PASSWORD_KEYS = new Set(['mat_khau', 'mat_khau_cu', 'mat_khau_moi', 'mat_khau_hash', 'password', 'accessToken', 'credential', 'recaptchaToken'])

const MALICIOUS_PATTERNS = [
  { name: 'XSS_SCRIPT', regex: /<\s*script\b[^>]*>|<\s*\/\s*script\s*>/i },
  { name: 'XSS_EVENT_HANDLER', regex: /\bon(error|load|click|mouseover|focus)\s*=/i },
  { name: 'XSS_JS_URI', regex: /javascript\s*:/i },
  { name: 'SQLI_UNION_SELECT', regex: /\bunion\b\s+(all\s+)?\bselect\b/i },
  { name: 'SQLI_STACKED_DROP', regex: /;\s*(drop|truncate|alter)\s+(table|database)\b/i },
  { name: 'SQLI_SLEEP_BENCHMARK', regex: /\b(sleep|benchmark)\s*\(\s*\d+/i },
  { name: 'PATH_TRAVERSAL', regex: /(\.\.[\/\\]){2,}/ },
]

function writeSecurityLog(event) {
  try {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true })
    fs.appendFileSync(
      SECURITY_LOG_FILE,
      `[${new Date().toISOString()}] ${JSON.stringify(event)}\n`,
      'utf8'
    )
  } catch (err) {
    console.error('[SecurityLog Error]:', err.message)
  }
}

function getStaticBlockedIps() {
  const raw = process.env.BLOCKED_IPS || ''
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  )
}

function sanitizeAndInspect(value, keyPath = '', skipInspection = false) {
  if (typeof value === 'string') {
    // Loại bỏ null bytes & ký tự điều khiển nguy hiểm (giữ lại \n, \r, \t)
    const cleaned = value.replace(/\0/g, '').replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')

    // Bỏ qua kiểm tra pattern đối với mật khẩu hoặc ảnh base64
    if (!skipInspection && !cleaned.startsWith('data:image/')) {
      for (const pattern of MALICIOUS_PATTERNS) {
        if (pattern.regex.test(cleaned)) {
          return { cleaned, threat: `${pattern.name} tại ${keyPath || 'input'}` }
        }
      }
    }
    return { cleaned, threat: null }
  }

  if (Array.isArray(value)) {
    const out = []
    for (let i = 0; i < value.length; i++) {
      const res = sanitizeAndInspect(value[i], `${keyPath}[${i}]`, skipInspection)
      if (res.threat) return res
      out.push(res.cleaned)
    }
    return { cleaned: out, threat: null }
  }

  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      const isPw = PASSWORD_KEYS.has(k)
      const res = sanitizeAndInspect(v, keyPath ? `${keyPath}.${k}` : k, skipInspection || isPw)
      if (res.threat) return res
      out[k] = res.cleaned
    }
    return { cleaned: out, threat: null }
  }

  return { cleaned: value, threat: null }
}

function recordViolation(ip) {
  const now = Date.now()
  const entry = violationMap.get(ip) || { count: 0, blockedUntil: 0 }
  entry.count += 1
  if (entry.count >= MAX_VIOLATIONS) {
    entry.blockedUntil = now + BAN_DURATION_MS
  }
  violationMap.set(ip, entry)
  return entry
}

/**
 * WAF Middleware:
 * - Chặn IP trong BLOCKED_IPS hoặc IP vi phạm nhiều lần
 * - Lọc/làm sạch null-byte & kiểm tra payload XSS / SQLi / Path Traversal
 * - Ghi log bảo mật các sự kiện đáng ngờ (401/403/429/WAF block)
 */
function wafMiddleware(req, res, next) {
  const ip = getClientIp(req)
  const now = Date.now()

  // 1. Kiểm tra IP bị chặn tĩnh hoặc tạm thời
  if (getStaticBlockedIps().has(ip)) {
    writeSecurityLog({ type: 'IP_BLOCKED_STATIC', ip, method: req.method, path: req.originalUrl })
    return res.status(403).json({ success: false, message: 'IP của bạn đã bị chặn truy cập!' })
  }

  const banInfo = violationMap.get(ip)
  if (banInfo && banInfo.blockedUntil > now) {
    writeSecurityLog({ type: 'IP_TEMP_BANNED', ip, method: req.method, path: req.originalUrl })
    return res.status(403).json({
      success: false,
      message: 'IP tạm thời bị khóa do phát hiện nhiều yêu cầu bất thường!',
    })
  } else if (banInfo && banInfo.blockedUntil && banInfo.blockedUntil <= now) {
    violationMap.delete(ip)
  }

  // 2. Làm sạch & kiểm tra query, params, body
  const targets = [
    { name: 'query', data: req.query },
    { name: 'params', data: req.params },
    { name: 'body', data: req.body },
  ]

  for (const t of targets) {
    if (!t.data || typeof t.data !== 'object') continue
    const result = sanitizeAndInspect(t.data, t.name)
    if (result.threat) {
      const v = recordViolation(ip)
      writeSecurityLog({
        type: 'WAF_BLOCKED',
        ip,
        method: req.method,
        path: req.originalUrl,
        threat: result.threat,
        violations: v.count,
      })
      return res.status(403).json({
        success: false,
        message: 'Yêu cầu chứa nội dung không an toàn và đã bị tường lửa (WAF) chặn!',
      })
    }
    req[t.name] = result.cleaned
  }

  // 3. Ghi log các phản hồi bảo mật (401, 403, 429)
  res.on('finish', () => {
    if ([401, 403, 429].includes(res.statusCode)) {
      writeSecurityLog({
        type: 'SECURITY_RESPONSE',
        status: res.statusCode,
        ip,
        method: req.method,
        path: req.originalUrl,
        user: req.user?.email || null,
      })
    }
  })

  next()
}

module.exports = { wafMiddleware, writeSecurityLog }
