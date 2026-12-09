const mysql = require('mysql2/promise')
require('dotenv').config()

const poolConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  database: process.env.DB_NAME || 'AetherPlant',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD ?? '',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 50,
  connectTimeout: 10000,
  decimalNumbers: true,
}

if (process.env.DB_SSL === 'true') {
  poolConfig.ssl = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  }
}

let pool = null

async function getPool() {
  if (!pool) {
    pool = mysql.createPool(poolConfig)
    const conn = await pool.getConnection()
    conn.release()
    console.log('✅ Kết nối MySQL thành công:', poolConfig.database)
  }
  return pool
}

/**
 * Chuyển đổi câu SQL có tham số đặt tên (@param) sang ? + mảng giá trị cho mysql2.
 * Bỏ qua ký tự @ nằm bên trong chuỗi nháy đơn '...'.
 */
function prepareNamedSql(sqlString, params = {}) {
  const values = []
  let out = ''
  let inSingleQuote = false

  for (let i = 0; i < sqlString.length; i++) {
    const ch = sqlString[i]
    if (ch === "'") {
      if (inSingleQuote && sqlString[i + 1] === "'") {
        out += "''"
        i++
        continue
      }
      inSingleQuote = !inSingleQuote
      out += ch
      continue
    }

    if (!inSingleQuote && ch === '@' && sqlString[i + 1] !== '@') {
      const match = sqlString.slice(i + 1).match(/^[A-Za-z_][A-Za-z0-9_]*/)
      if (match) {
        const key = match[0]
        if (Object.prototype.hasOwnProperty.call(params, key)) {
          let val = params[key]
          if (val === undefined) val = null
          values.push(val)
          out += '?'
          i += key.length
          continue
        }
      }
    }

    out += ch
  }

  return { sql: out, values }
}

async function query(sqlString, params = {}, conn = null) {
  const executor = conn || (await getPool())
  const { sql: preparedSql, values } = prepareNamedSql(sqlString, params)
  const [rows] = await executor.query(preparedSql, values)

  if (Array.isArray(rows)) {
    return {
      recordset: rows,
      rowsAffected: [rows.length],
      insertId: null,
    }
  }

  return {
    recordset: [],
    rowsAffected: [rows.affectedRows ?? 0],
    insertId: rows.insertId ?? null,
  }
}

module.exports = { getPool, query, prepareNamedSql }
