import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE } from '../../config'
import Icon from '../Icon/Icon'

const CATEGORY_ICON_MAP = {
  'Cây Trong Nhà': 'potted_plant',
  'Cây Ngoài Trời': 'park',
  'Sen Đá & Xương Rồng': 'psychiatry',
  'Chăm Sóc Cây': 'water_drop',
  'Chậu & Bình Hoa': 'inventory_2',
  'Hạt Giống & Củ': 'grain',
}

const FALLBACK_CATEGORIES = [
  { id: 1, ten_danh_muc: 'Cây Trong Nhà' },
  { id: 2, ten_danh_muc: 'Cây Ngoài Trời' },
  { id: 3, ten_danh_muc: 'Sen Đá & Xương Rồng' },
  { id: 4, ten_danh_muc: 'Chăm Sóc Cây' },
  { id: 5, ten_danh_muc: 'Chậu & Bình Hoa' },
  { id: 6, ten_danh_muc: 'Hạt Giống & Củ' },
]

function Categories() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)

  useEffect(() => {
    fetch(`${API_BASE}/danh-muc`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data)
        }
      })
      .catch((err) => console.error('Lỗi khi lấy dữ liệu danh mục:', err))
  }, [])

  return (
    <section
      aria-labelledby="heading-danh-muc"
      className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-lg"
    >
      <div className="flex items-baseline justify-between mb-5 gap-4">
        <h2 id="heading-danh-muc" className="font-headline text-headline-md text-on-surface">
          Danh Mục Tuyển Chọn
        </h2>
        <Link
          to="/products"
          className="text-label-lg font-label text-primary hover:text-secondary underline underline-offset-4 shrink-0"
        >
          Xem tất cả danh mục
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {categories.map((cat) => {
          const iconName = CATEGORY_ICON_MAP[cat.ten_danh_muc?.trim()] || 'eco'
          return (
            <Link
              key={cat.id}
              to="/products"
              state={{ category: cat.ten_danh_muc }}
              className="category-card bg-surface-container-lowest border border-outline-variant rounded-full px-5 py-3 flex items-center gap-2.5 text-left hover:border-primary hover:bg-secondary-container transition-colors duration-state-change ease-state-change"
            >
              <Icon name={iconName} className="text-primary text-[20px] shrink-0" />
              <span className="font-label text-label-lg text-on-surface">
                {cat.ten_danh_muc}
              </span>
              {typeof cat.so_luong_sp === 'number' && (
                <span className="font-label text-label-md text-on-surface-variant">
                  ({cat.so_luong_sp})
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default Categories
