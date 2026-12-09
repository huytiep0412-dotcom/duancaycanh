import fallbackPlant from '../assets/images/monstera.png'

export function formatVND(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')}đ`
}

export function getImageUrl(path) {
  if (!path || typeof path !== 'string') return fallbackPlant
  return path
}
