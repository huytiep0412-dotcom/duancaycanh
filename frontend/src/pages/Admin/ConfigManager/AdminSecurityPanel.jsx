import { useState, useEffect, useCallback } from 'react'
import { FiLock, FiShield, FiCheck, FiAlertCircle, FiKey } from 'react-icons/fi'
import { API_ORIGIN } from '../../../config'
import { useAuth } from '../../../context/AuthContext'
import { validateStrongPassword } from '../../../utils/passwordPolicy'

function AdminSecurityPanel({ onNotify }) {
  const { token: contextToken } = useAuth()
  const authToken = contextToken || sessionStorage.getItem('adminToken') || ''

  const [secInfo, setSecInfo] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [loading, setLoading] = useState(true)

  // Change password state
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwLoading, setPwLoading] = useState(false)

  // 2FA state
  const [setupData, setSetupData] = useState(null) // { secret, otpauthUrl }
  const [totpOtp, setTotpOtp] = useState('')
  const [disablePw, setDisablePw] = useState('')
  const [mfaLoading, setMfaLoading] = useState(false)

  const fetchSecurityInfo = useCallback(async () => {
    if (!authToken) {
      setLoading(false)
      return
    }
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await res.json()
      if (res.ok && data.user) {
        setSecInfo(data.user)
      }
      const logRes = await fetch(`${API_ORIGIN}/api/auth/audit-logs?limit=15`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const logData = await logRes.json()
      if (logRes.ok && Array.isArray(logData.logs)) {
        setAuditLogs(logData.logs)
      }
    } catch (err) {
      console.error('Lỗi tải thông tin bảo mật:', err)
    } finally {
      setLoading(false)
    }
  }, [authToken])

  useEffect(() => {
    fetchSecurityInfo()
  }, [fetchSecurityInfo])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    const pwErr = validateStrongPassword(newPw)
    if (pwErr) {
      onNotify(pwErr, 'error')
      return
    }
    if (newPw !== confirmPw) {
      onNotify('Mật khẩu xác nhận không khớp!', 'error')
      return
    }
    setPwLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ mat_khau_cu: oldPw, mat_khau_moi: newPw }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Đổi mật khẩu thất bại')
      onNotify(data.message || 'Đổi mật khẩu thành công!')
      setOldPw('')
      setNewPw('')
      setConfirmPw('')
      fetchSecurityInfo()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setPwLoading(false)
    }
  }

  const handleStartTotpSetup = async () => {
    setMfaLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/2fa/setup`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Không thể tạo khóa 2FA')
      setSetupData({ secret: data.secret, otpauthUrl: data.otpauthUrl })
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setMfaLoading(false)
    }
  }

  const handleEnableTotp = async (e) => {
    e.preventDefault()
    if (!setupData?.secret) return
    setMfaLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/2fa/enable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ method: 'totp', secret: setupData.secret, otp: totpOtp }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Kích hoạt 2FA thất bại')
      onNotify(data.message)
      setSetupData(null)
      setTotpOtp('')
      fetchSecurityInfo()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setMfaLoading(false)
    }
  }

  const handleEnableEmailOtp = async () => {
    setMfaLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/2fa/enable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ method: 'email' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Kích hoạt Email OTP thất bại')
      onNotify(data.message)
      setSetupData(null)
      fetchSecurityInfo()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setMfaLoading(false)
    }
  }

  const handleDisable2FA = async (e) => {
    e.preventDefault()
    setMfaLoading(true)
    try {
      const res = await fetch(`${API_ORIGIN}/api/auth/2fa/disable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ mat_khau: disablePw }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Không thể tắt 2FA')
      onNotify(data.message)
      setDisablePw('')
      fetchSecurityInfo()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setMfaLoading(false)
    }
  }

  if (loading || !secInfo) return null

  const ageDays = secInfo.passwordAgeDays ?? 0
  const maxDays = secInfo.passwordMaxAgeDays ?? 90

  return (
    <div className="pm-card" style={{ marginBottom: '24px', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiShield /> Bảo mật Tài khoản Quản trị ({secInfo.email})
          </h2>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0' }}>
            Chính sách mật khẩu mạnh (&gt;12 ký tự, hoa/thường/số/đặc biệt), đổi định kỳ {maxDays} ngày, chống tái sử dụng 5 mật khẩu gần nhất và MFA/2FA.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span
            className="pm-table__type-badge"
            style={
              secInfo.passwordExpired
                ? { background: '#ffebee', color: '#c62828' }
                : { background: '#e8f5e9', color: '#2e7d32' }
            }
          >
            Tuổi mật khẩu: {ageDays}/{maxDays} ngày {secInfo.passwordExpired ? '(Cần đổi ngay!)' : ''}
          </span>
          <span
            className="pm-table__type-badge"
            style={
              secInfo.two_factor_enabled
                ? { background: '#e3f2fd', color: '#1565c0' }
                : { background: '#fff3e0', color: '#e65100' }
            }
          >
            2FA: {secInfo.two_factor_enabled ? `Đang bật (${secInfo.two_factor_method === 'email' ? 'Email OTP' : 'Authenticator'})` : 'Chưa bật'}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Đổi mật khẩu mạnh */}
        <form onSubmit={handleChangePassword} style={{ background: '#f9fafb', padding: '16px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginTop: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiLock size={15} /> Đổi mật khẩu định kỳ
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input
              type="password"
              placeholder="Mật khẩu hiện tại"
              value={oldPw}
              onChange={(e) => setOldPw(e.target.value)}
              required
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
            <input
              type="password"
              placeholder="Mật khẩu mới (>12 ký tự, hoa/thường/số/đặc biệt)"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              required
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
            <input
              type="password"
              placeholder="Xác nhận mật khẩu mới"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              required
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
            <button type="submit" className="pm-btn pm-btn--primary" disabled={pwLoading}>
              {pwLoading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </div>
        </form>

        {/* Cấu hình MFA / 2FA */}
        <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginTop: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiKey size={15} /> Xác thực đa nhân tố (MFA / 2FA)
          </h3>

          {secInfo.two_factor_enabled ? (
            <form onSubmit={handleDisable2FA} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={{ fontSize: '13px', color: '#15803d', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiCheck /> Tài khoản đang được bảo vệ bằng 2FA ({secInfo.two_factor_method === 'email' ? 'Email OTP' : 'TOTP Authenticator'}).
              </p>
              <input
                type="password"
                placeholder="Nhập mật khẩu hiện tại để tắt 2FA"
                value={disablePw}
                onChange={(e) => setDisablePw(e.target.value)}
                required
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
              />
              <button type="submit" className="pm-btn" style={{ background: '#fee2e2', color: '#b91c1c' }} disabled={mfaLoading}>
                {mfaLoading ? 'Đang xử lý...' : 'Tắt 2FA'}
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={{ fontSize: '13px', color: '#b45309', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiAlertCircle /> Khuyến nghị bật 2FA cho tất cả tài khoản quản trị.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="pm-btn pm-btn--primary" onClick={handleStartTotpSetup} disabled={mfaLoading}>
                  Bật Authenticator (TOTP)
                </button>
                <button type="button" className="pm-btn" onClick={handleEnableEmailOtp} disabled={mfaLoading}>
                  Bật Email OTP
                </button>
              </div>

              {setupData && (
                <form onSubmit={handleEnableTotp} style={{ marginTop: '8px', padding: '12px', background: '#fff', borderRadius: '8px', border: '1px solid #d1d5db', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '12px', color: '#374151', wordBreak: 'break-all' }}>
                    <strong>Mã Secret (nhập vào Google/Microsoft Authenticator):</strong><br />
                    <code style={{ background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px' }}>{setupData.secret}</code>
                  </div>
                  <input
                    type="text"
                    placeholder="Nhập mã 6 số từ Authenticator để kích hoạt"
                    value={totpOtp}
                    onChange={(e) => setTotpOtp(e.target.value)}
                    maxLength={6}
                    required
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                  />
                  <button type="submit" className="pm-btn pm-btn--primary" disabled={mfaLoading}>
                    Xác nhận & Kích hoạt 2FA
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Nhật ký bảo mật & hoạt động (Audit Log) */}
      <div style={{ marginTop: '20px', background: '#f9fafb', padding: '16px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginTop: 0, marginBottom: '10px' }}>
          Nhật ký hoạt động & bảo mật (Audit Log gần đây)
        </h3>
        {auditLogs.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>Chưa có dữ liệu nhật ký.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="pm-table" style={{ fontSize: '12px' }}>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Tài khoản</th>
                  <th>Hành động</th>
                  <th>Đối tượng</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.ngay_tao).toLocaleString('vi-VN')}</td>
                    <td>{log.email || 'Ẩn danh'}</td>
                    <td><strong>{log.hanh_dong}</strong></td>
                    <td>{log.doi_tuong || '-'}</td>
                    <td>{log.ip_address || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminSecurityPanel
