import { API_ORIGIN } from '../../config'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FiStar } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { showToast } from '../Toast/Toast'
import './InteractiveStarRating.css'

const API_BASE = `${API_ORIGIN}/api`

function InteractiveStarRating({ product }) {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Local state for immediate UI feedback
  const [hoverRating, setHoverRating] = useState(0)
  const [localRating, setLocalRating] = useState(product.diem_danh_gia_tb || 0)
  const [localTotal, setLocalTotal] = useState(product.tong_luot_danh_gia || 0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRating = async (ratingValue) => {
    if (!currentUser) {
      showToast({
        type: 'info',
        title: 'Cần đăng nhập',
        message: 'Vui lòng đăng nhập để đánh giá sản phẩm!',
      })
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } })
      return
    }

    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      const token = sessionStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      const response = await fetch(`${API_BASE}/danh-gia`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          id_san_pham: product.id,
          id_nguoi_dung: currentUser.id,
          so_sao: ratingValue,
          noi_dung: '', // Đánh giá nhanh trên card không cần nội dung
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const newTotal = localTotal + 1
        const newRating = (localRating * localTotal + ratingValue) / newTotal

        setLocalRating(newRating)
        setLocalTotal(newTotal)

        showToast('Cảm ơn bạn đã đánh giá sản phẩm!', 'success')
      } else {
        showToast(data.error || data.message || 'Lỗi khi gửi đánh giá', 'error')
      }
    } catch (error) {
      console.error('Lỗi đánh giá:', error)
      showToast('Đã có lỗi xảy ra, vui lòng thử lại sau.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayRating = hoverRating > 0 ? hoverRating : localRating

  return (
    <div className="interactive-rating">
      <div
        className="interactive-rating__stars"
        onMouseLeave={() => setHoverRating(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            size={14}
            className={`interactive-rating__star ${star <= displayRating ? 'interactive-rating__star--filled' : ''}`}
            fill={star <= displayRating ? '#ffc107' : 'none'}
            onMouseEnter={() => setHoverRating(star)}
            onClick={() => handleRating(star)}
            style={{ cursor: isSubmitting ? 'wait' : 'pointer' }}
          />
        ))}
      </div>
      <span className="product-card__reviews">({localTotal})</span>
      <span className="product-card__sold">| Đã bán {product.da_ban || 0}</span>
    </div>
  )
}

export default InteractiveStarRating
