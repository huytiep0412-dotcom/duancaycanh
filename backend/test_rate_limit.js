/**
 * Script kiểm thử các lớp phòng chống DDoS / Spam ở tầng ứng dụng (backend/server.js)
 * CHỈ CHẠY TRÊN LOCALHOST (127.0.0.1 / localhost) ĐỂ KIỂM THỬ HỆ THỐNG NỘI BỘ.
 *
 * Cách chạy:
 *   node test_rate_limit.js            -> Test Helmet headers, Payload 1MB (413), Auth Rate Limit (10 req/15p)
 *   node test_rate_limit.js --global   -> Chạy thêm test Global API Rate Limit (120 req/phút)
 *
 * Lưu ý: Sau khi test bị chặn 429, hãy restart backend (hoặc đợi hết cửa sổ thời gian) để reset bộ đếm IP local.
 */

const fs = require('fs')
const path = require('path')

const BASE_URL = process.env.TEST_API_URL || 'http://127.0.0.1:5000'
const RUN_GLOBAL = process.argv.includes('--global')

// Khóa cứng chỉ cho phép test trên localhost/127.0.0.1
function assertLocalhostOnly(urlStr) {
  const parsed = new URL(urlStr)
  const allowedHosts = new Set(['localhost', '127.0.0.1', '::1'])
  if (!allowedHosts.has(parsed.hostname)) {
    console.error(`❌ Từ chối chạy: Script QA này chỉ được phép kiểm thử localhost (nhận được: ${parsed.hostname}).`)
    process.exit(1)
  }
}

function logResult(name, passed, detail) {
  const icon = passed ? '✅ PASS' : '❌ FAIL'
  console.log(`${icon} | ${name}`)
  if (detail) console.log(`       ↳ ${detail}`)
}

async function checkServerReachable() {
  try {
    const res = await fetch(`${BASE_URL}/`)
    return res
  } catch (err) {
    console.error(`❌ Không kết nối được tới ${BASE_URL}. Hãy khởi động backend trước (npm run dev).`)
    console.error(`   Chi tiết: ${err.message}`)
    process.exit(1)
  }
}

// 1. Kiểm tra Security Headers (Helmet)
async function testSecurityHeaders(rootRes) {
  const xContentType = rootRes.headers.get('x-content-type-options')
  const xPoweredBy = rootRes.headers.get('x-powered-by')
  const passed = xContentType === 'nosniff' && !xPoweredBy
  logResult(
    'Security Headers (Helmet)',
    passed,
    `x-content-type-options=${xContentType || 'none'}, x-powered-by=${xPoweredBy || 'đã ẩn'}`
  )
  return passed
}

// 2. Kiểm tra giới hạn kích thước payload (> 1MB phải trả về 413)
async function testPayloadLimit() {
  const oversizedText = 'A'.repeat(1.15 * 1024 * 1024) // ~1.15 MB
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@local.dev', mat_khau: oversizedText }),
  })
  const data = await res.json().catch(() => ({}))
  const passed = res.status === 413
  logResult(
    'Giới hạn Payload 1MB (chống tràn RAM)',
    passed,
    `HTTP ${res.status} — ${data.message || 'Không có thông báo'}`
  )
  return passed
}

// 3. Kiểm tra Auth Rate Limit (tự đọc RateLimit-Limit từ header, hiện tại là 20 req / 15 phút)
async function testAuthRateLimit() {
  let maxRequests = 22
  let first429At = null
  let last429Msg = ''
  let limitHeader = ''

  for (let i = 1; i <= maxRequests; i++) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ratelimit-qa@local.dev',
      }),
    })

    if (!limitHeader) {
      limitHeader = res.headers.get('ratelimit-limit') || ''
      const parsedLimit = parseInt(limitHeader, 10)
      if (!Number.isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100) {
        maxRequests = parsedLimit + 2
      }
    }

    if (res.status === 429) {
      first429At = i
      const data = await res.json().catch(() => ({}))
      last429Msg = data.message || 'Too Many Requests'
      break
    }
  }

  const passed = first429At !== null
  logResult(
    `Auth Rate Limit (/api/auth/login: ${limitHeader || 20} req / 15 phút)`,
    passed,
    passed
      ? `Đã chặn HTTP 429 tại request #${first429At} (RateLimit-Limit: ${limitHeader || '20'}) — "${last429Msg}"`
      : `Không thấy HTTP 429 sau ${maxRequests} request!`
  )
  return passed
}

// 4. Kiểm tra Global API Rate Limit (120 req / phút -> req thứ 121 bị 429)
async function testGlobalRateLimit() {
  const MAX_REQUESTS = 130
  let first429At = null
  let last429Msg = ''
  let okCount = 0

  for (let i = 1; i <= MAX_REQUESTS; i++) {
    const res = await fetch(`${BASE_URL}/api/auth/me`)
    if (res.status === 429) {
      first429At = i
      const data = await res.json().catch(() => ({}))
      last429Msg = data.message || 'Too Many Requests'
      break
    }
    okCount++
  }

  const passed = first429At !== null
  logResult(
    'Global API Rate Limit (/api: 120 req / phút)',
    passed,
    passed
      ? `Cho qua ${okCount} req, chặn HTTP 429 tại request #${first429At} — "${last429Msg}"`
      : `Không thấy HTTP 429 sau ${MAX_REQUESTS} request!`
  )
  return passed
}

// 5. Kiểm tra file log bảo mật có ghi nhận sự kiện 429
function testSecurityLogRecorded() {
  const logFile = path.resolve(__dirname, 'logs', 'security.log')
  if (!fs.existsSync(logFile)) {
    logResult('Ghi log bảo mật (backend/logs/security.log)', false, 'Chưa tìm thấy file logs/security.log')
    return false
  }
  const content = fs.readFileSync(logFile, 'utf8')
  const has429 = content.includes('"status":429') || content.includes('429')
  logResult(
    'Ghi log bảo mật (backend/logs/security.log)',
    has429,
    has429 ? 'Đã ghi nhận phản hồi HTTP 429 trong security.log' : 'Chưa thấy bản ghi 429 trong security.log'
  )
  return has429
}

async function main() {
  assertLocalhostOnly(BASE_URL)

  console.log('======================================================')
  console.log(`🛡️  KIỂM THỬ CHỐNG DDOS / RATE LIMIT (${BASE_URL})`)
  console.log('======================================================\n')

  const rootRes = await checkServerReachable()
  const results = []

  results.push(await testSecurityHeaders(rootRes))
  results.push(await testPayloadLimit())
  results.push(await testAuthRateLimit())

  if (RUN_GLOBAL) {
    results.push(await testGlobalRateLimit())
  } else {
    console.log('ℹ️  Bỏ qua test Global 120 req/phút (thêm cờ --global nếu muốn chạy luôn).')
  }

  // Đợi 150ms cho res.on('finish') ghi xong log
  await new Promise((r) => setTimeout(r, 150))
  results.push(testSecurityLogRecorded())

  const passedCount = results.filter(Boolean).length
  console.log('\n======================================================')
  console.log(`📊 Kết quả: ${passedCount}/${results.length} bài kiểm thử đạt (PASS)`)
  console.log('💡 Mẹo: Restart lại backend để xóa bộ đếm rate-limit trong RAM sau khi test.')
  console.log('======================================================')

  process.exit(passedCount === results.length ? 0 : 1)
}

main()
