import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE } from '../../config'
import Icon from '../Icon/Icon'

const FALLBACK_TESTIMONIALS = [
  {
    ho_ten: 'Ngọc Hân',
    role: 'Kiến trúc sư nội thất',
    tin_nhan:
      'Cây của Aether rất khỏe và thuần khí hậu, phối chậu gốm tinh tế giúp không gian căn hộ ấm áp hẳn lên.',
    so_sao: 5,
  },
  {
    ho_ten: 'Quốc Bảo',
    role: 'Khách hàng tại TP. Thủ Đức',
    tin_nhan:
      'Đóng gói cực kỳ cẩn thận, có thẻ hướng dẫn tưới và ánh sáng rõ ràng. Mình đặt 4 chậu đều nguyên vẹn.',
    so_sao: 5,
  },
  {
    ho_ten: 'Thanh Trúc',
    role: 'Người yêu cây cảnh',
    tin_nhan:
      'Nhờ bạn tư vấn chọn cây hợp góc phòng ít nắng, tới giờ cây vẫn ra lá non đều đặn.',
    so_sao: 5,
  },
]

function Testimonials() {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_BASE}/contact/testimonials`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const merged = [...data.data, ...FALLBACK_TESTIMONIALS].slice(0, 3)
          setTestimonials(merged)
        } else {
          setTestimonials(FALLBACK_TESTIMONIALS)
        }
      })
      .catch((err) => {
        console.error('Error fetching testimonials:', err)
        setTestimonials(FALLBACK_TESTIMONIALS)
      })
      .finally(() => setLoading(false))
  }, [])

  const getInitials = (name) => {
    if (!name) return 'A'
    const names = name.trim().split(/\s+/)
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase()
    }
    return name[0].toUpperCase()
  }

  return (
    <section
      aria-labelledby="heading-testimonials"
      className="bg-surface-container-low border-t border-outline-variant py-gutter-xl lg:py-section"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md mb-3">
              Cảm Nhận Khách Hàng
            </span>
            <h2
              id="heading-testimonials"
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
            >
              Khách Hàng Nói Gì Về Aether
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Hàng nghìn góc xanh đã được đồng hành cùng khách hàng yêu thiên nhiên.
            </p>
          </div>
          <Link
            to="/all-reviews"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4 shrink-0"
          >
            <span>Xem tất cả đánh giá</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center font-body text-body-md text-on-surface-variant">
            Đang tải đánh giá...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {testimonials.map((t, index) => (
              <article
                key={index}
                className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 flex flex-col gap-4 h-full"
              >
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(t.so_sao || 5)].map((_, i) => (
                    <Icon key={i} name="star" className="text-[18px]" />
                  ))}
                </div>
                <p className="font-body text-body-md text-on-surface flex-1 text-pretty">
                  “{t.tin_nhan}”
                </p>
                <div className="pt-3 border-t border-outline-variant flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-lg shrink-0">
                    {getInitials(t.ho_ten)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-title text-title-md text-on-surface truncate">
                      {t.ho_ten}
                    </div>
                    <div className="font-body text-label-md text-on-surface-variant truncate">
                      {t.role || 'Khách hàng'}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default Testimonials
