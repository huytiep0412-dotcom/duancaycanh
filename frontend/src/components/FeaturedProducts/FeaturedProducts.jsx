import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE } from '../../config'
import ProductCard from '../ProductCard/ProductCard'
import Icon from '../Icon/Icon'

const BADGE_TABS = ['Tất cả', 'Bán chạy', 'Mới', 'Phổ biến', 'Giảm giá']

function FeaturedProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeBadge, setActiveBadge] = useState('Tất cả')
  const [activeMaterial, setActiveMaterial] = useState('all')
  const [activePrice, setActivePrice] = useState('all')

  useEffect(() => {
    fetch(`${API_BASE}/san-pham`)
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Lỗi tải sản phẩm:', err))
      .finally(() => setLoading(false))
  }, [])

  const materials = useMemo(() => {
    const set = new Set()
    products.forEach((p) => {
      if (p.chat_lieu_chau && p.chat_lieu_chau.trim()) {
        set.add(p.chat_lieu_chau.trim())
      }
    })
    return Array.from(set)
  }, [products])

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (activeBadge !== 'Tất cả' && p.nhan_san_pham !== activeBadge) return false
        if (activeMaterial !== 'all' && (p.chat_lieu_chau || '').trim() !== activeMaterial) {
          return false
        }
        const price = Number(p.gia_ban || 0)
        if (activePrice === 'under-200' && price >= 200000) return false
        if (activePrice === '200-500' && (price < 200000 || price > 500000)) return false
        if (activePrice === 'over-500' && price <= 500000) return false
        return true
      })
      .slice(0, 8)
  }, [products, activeBadge, activeMaterial, activePrice])

  const resetFilters = () => {
    setActiveBadge('Tất cả')
    setActiveMaterial('all')
    setActivePrice('all')
  }

  return (
    <section
      id="san-pham"
      aria-labelledby="heading-san-pham"
      className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-xl"
    >
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              id="heading-san-pham"
              className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
            >
              Sản Phẩm Nổi Bật
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Cây khỏe mạnh, thuần khí hậu, phối sẵn cùng chậu thủ công tinh xảo.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              Hiển thị {filteredProducts.length} sản phẩm
            </span>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-secondary underline underline-offset-4"
            >
              <span>Xem tất cả</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-outline-variant">
          <div
            role="group"
            aria-label="Lọc nhanh theo nhãn sản phẩm"
            className="flex flex-wrap items-center gap-2.5"
          >
            {BADGE_TABS.map((badge) => {
              const active = activeBadge === badge
              return (
                <button
                  key={badge}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveBadge(badge)}
                  className={`inline-flex items-center px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {badge}
                </button>
              )
            })}
          </div>

          {/* Dropdowns: Pot Material & Price Range */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="material-filter"
                className="font-label text-label-md text-on-surface-variant"
              >
                Chất liệu chậu:
              </label>
              <select
                id="material-filter"
                value={activeMaterial}
                onChange={(e) => setActiveMaterial(e.target.value)}
                className="rounded-[8px] border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface py-2 pl-3 pr-8 focus:border-primary focus:ring-primary"
              >
                <option value="all">Tất cả chất liệu</option>
                {materials.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="price-filter"
                className="font-label text-label-md text-on-surface-variant"
              >
                Khoảng giá:
              </label>
              <select
                id="price-filter"
                value={activePrice}
                onChange={(e) => setActivePrice(e.target.value)}
                className="rounded-[8px] border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface py-2 pl-3 pr-8 focus:border-primary focus:ring-primary"
              >
                <option value="all">Tất cả mức giá</option>
                <option value="under-200">Dưới 200.000đ</option>
                <option value="200-500">200.000đ – 500.000đ</option>
                <option value="over-500">Trên 500.000đ</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-surface-container" />
              <div className="p-4 flex flex-col gap-3">
                <div className="h-4 w-24 bg-surface-container rounded" />
                <div className="h-5 w-3/4 bg-surface-container rounded" />
                <div className="h-10 w-full bg-surface-container rounded mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-16 px-6 text-center flex flex-col items-center gap-4 bg-surface-container-low border border-outline-variant rounded-lg mt-4">
          <Icon name="search_off" className="text-primary text-[40px]" />
          <h3 className="font-title text-title-lg text-on-surface">
            Không tìm thấy sản phẩm phù hợp
          </h3>
          <p className="font-body text-body-md text-on-surface-variant max-w-md mx-auto">
            Thử điều chỉnh bộ lọc chất liệu chậu, khoảng giá hoặc nhãn sản phẩm để xem thêm các mẫu cây khác.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change font-label text-label-lg"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      )}
    </section>
  )
}

export default FeaturedProducts
