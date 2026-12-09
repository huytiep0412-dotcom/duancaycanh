/**
 * Kiểm tra chính sách mật khẩu mạnh khớp với backend:
 * - Độ dài > 12 ký tự (tối thiểu 13 ký tự)
 * - Có chữ hoa, chữ thường, chữ số và ký tự đặc biệt
 */
export function validateStrongPassword(password) {
  if (typeof password !== 'string' || password.length <= 12) {
    return 'Mật khẩu phải có độ dài hơn 12 ký tự (tối thiểu 13 ký tự)!'
  }
  if (!/[A-Z]/.test(password)) {
    return 'Mật khẩu phải chứa ít nhất 1 chữ cái viết hoa (A-Z)!'
  }
  if (!/[a-z]/.test(password)) {
    return 'Mật khẩu phải chứa ít nhất 1 chữ cái viết thường (a-z)!'
  }
  if (!/[0-9]/.test(password)) {
    return 'Mật khẩu phải chứa ít nhất 1 chữ số (0-9)!'
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (ví dụ: !@#$%^&*)!'
  }
  return null
}
