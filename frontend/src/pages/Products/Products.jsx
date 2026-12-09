import { useState, useMemo, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { API_BASE } from '../../config'
import GoogleSearchBar from '../../components/GoogleSearchBar/GoogleSearchBar'
import ProductCard from '../../components/ProductCard/ProductCard'
import Icon from '../../components/Icon/Icon'

function Products() {
  const location = useLocation()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState(location.state?.category || 'All Products')
  const [sortOption, setSortOption] = useState('default')
  const [searchQuery, setSearchQuery] = useState(location.state?.searchQuery || '')
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 12

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(`${API_BASE}/san-pham`),
          fetch(`${API_BASE}/danh-muc`),
        ])
        if (!prodRes.ok || !catRes.ok) throw new Error('Lỗi kết nối máy chủ')
        const [prodData, catData] = await Promise.all([prodRes.json(), catRes.json()])
        setProducts(Array.isArray(prodData) ? prodData : [])
        setCategories(Array.isArray(catData) ? catData : [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (location.state?.category) {
      setActiveCategory(location.state.category)
      setCurrentPage(1)
    } else if (location.state && !location.state.category) {
      setActiveCategory('All Products')
    }
    if (typeof location.state?.searchQuery === 'string') {
      setSearchQuery(location.state.searchQuery)
      setCurrentPage(1)
    }
  }, [location.state])

  const handleCategoryChange = (category) => {
    setActiveCategory(category)
    setCurrentPage(1)
  }

  const processedProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      const matchesCategory =
        activeCategory === 'All Products' ||
        (p.category && p.category.trim() === activeCategory)
      const matchesSearch = p.ten_san_pham
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
      const matchesNewest = sortOption === 'newest' ? p.nhan_san_pham === 'Mới' : true
      const matchesPopular = sortOption === 'popular' ? p.nhan_san_pham === 'Phổ biến' : true

      return matchesCategory && matchesSearch && matchesNewest && matchesPopular
    })

    const sorted = [...filtered]
    switch (sortOption) {
      case 'price-asc':
        sorted.sort((a, b) => a.gia_ban - b.gia_ban)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.gia_ban - a.gia_ban)
        break
      case 'newest':
        sorted.sort((a, b) => {
          const dateA = a.ngay_tao ? new Date(a.ngay_tao) : 0
          const dateB = b.ngay_tao ? new Date(b.ngay_tao) : 0
          if (dateB !== dateA) return dateB - dateA
          return b.id - a.id
        })
        break
      case 'popular':
      default:
        sorted.sort((a, b) => {
          const ratingDiff = (b.diem_danh_gia_tb || 0) - (a.diem_danh_gia_tb || 0)
          if (ratingDiff !== 0) return ratingDiff
          return (b.tong_luot_danh_gia || 0) - (a.tong_luot_danh_gia || 0)
        })
        break
    }
    return sorted
  }, [products, activeCategory, sortOption, searchQuery])

  const categoryCounts = useMemo(() => {
    const counts = { 'All Products': products.length }
    categories.forEach((cat) => {
      counts[cat.ten_danh_muc] = cat.so_luong_sp
    })
    return counts
  }, [products, categories])

  const totalPages = Math.ceil(processedProducts.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const currentProducts = processedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 180, behavior: 'smooth' })
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
    window.scrollTo({ top: 180, behavior: 'smooth' })
  }

  const resetAll = () => {
    setActiveCategory('All Products')
    setSearchQuery('')
    setSortOption('default')
    setCurrentPage(1)
  }

  return (
    <main className="flex-1">
      {/* Page Hero */}
      <section className="bg-surface-container-low border-b border-outline-variant py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
            <Icon name="potted_plant" className="text-[16px]" />
            <span>Bộ Sưu Tập Tuyển Chọn</span>
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-primary">
            Thư Viện Cây Cảnh &amp; Chậu Thủ Công
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Khám phá những mẫu cây nội thất, bonsai và phụ kiện chăm sóc được ươm dưỡng khỏe mạnh cho mọi không gian sống.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 flex flex-col gap-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 lg:sticky lg:top-24">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Tìm kiếm</span>
              <GoogleSearchBar
                placeholder="Tìm theo tên cây..."
                initialValue={searchQuery}
                onSearchSelect={(val) => {
                  setSearchQuery(val)
                  setCurrentPage(1)
                }}
              />
            </div>

            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
              <h2 className="font-title text-title-md text-on-surface mb-1">Danh mục</h2>
              <button
                type="button"
                onClick={() => handleCategoryChange('All Products')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[8px] font-label text-label-lg transition-colors ${
                  activeCategory === 'All Products'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-secondary-container'
                }`}
              >
                <span>Tất cả sản phẩm</span>
                <span className="tabular-nums text-label-md opacity-80">
                  {categoryCounts['All Products'] || 0}
                </span>
              </button>

              <ul className="flex flex-col gap-1.5">
                {categories.map((cat) => {
                  const active = activeCategory === cat.ten_danh_muc
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(cat.ten_danh_muc)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[8px] font-label text-label-lg transition-colors text-left ${
                          active
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                        }`}
                      >
                        <span>{cat.ten_danh_muc}</span>
                        <span className="tabular-nums text-label-md opacity-80">
                          {cat.so_luong_sp || 0}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </aside>

          {/* Main Grid */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {activeCategory === 'All Products' ? 'Tất cả sản phẩm' : activeCategory}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Tìm thấy {processedProducts.length} sản phẩm
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="sort"
                  className="font-label text-label-md text-on-surface-variant shrink-0"
                >
                  Sắp xếp:
                </label>
                <select
                  id="sort"
                  value={sortOption}
                  onChange={(e) => {
                    setSortOption(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="rounded-[8px] border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface py-2 pl-3 pr-8 focus:border-primary focus:ring-primary"
                >
                  <option value="default">Mặc định</option>
                  <option value="popular">Phổ biến</option>
                  <option value="newest">Mới về</option>
                  <option value="price-asc">Giá: Thấp đến cao</option>
                  <option value="price-desc">Giá: Cao đến thấp</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center font-body text-body-lg text-on-surface-variant">
                Đang tải danh sách sản phẩm...
              </div>
            ) : error ? (
              <div className="py-12 px-6 text-center bg-error-container text-on-error-container rounded-lg border border-error/20">
                <p className="font-title text-title-md">Không thể tải dữ liệu: {error}</p>
                <p className="font-body text-body-md mt-1">
                  Vui lòng kiểm tra kết nối và thử lại sau.
                </p>
              </div>
            ) : processedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                  {currentProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="pt-6 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                      aria-label="Trang trước"
                      className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-secondary-container disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                    >
                      <Icon name="chevron_left" className="text-[20px]" />
                    </button>
                    <span className="font-label text-label-lg text-on-surface tabular-nums">
                      Trang <strong>{currentPage}</strong> / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      aria-label="Trang tiếp theo"
                      className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-secondary-container disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                    >
                      <Icon name="chevron_right" className="text-[20px]" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-16 px-6 text-center flex flex-col items-center gap-4 bg-surface-container-low border border-outline-variant rounded-lg">
                <Icon name="search_off" className="text-primary text-[40px]" />
                <h3 className="font-title text-title-lg text-on-surface">
                  Không tìm thấy sản phẩm phù hợp
                </h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  Thử thay đổi danh mục hoặc từ khóa tìm kiếm khác nhé.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Products
