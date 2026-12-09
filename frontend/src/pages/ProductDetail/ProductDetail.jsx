import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { API_BASE } from '../../config'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { formatVND, getImageUrl } from '../../utils/format'
import { showToast } from '../../components/Toast/Toast'
import ProductCard from '../../components/ProductCard/ProductCard'
import Icon from '../../components/Icon/Icon'

const POT_OPTIONS = ['Chậu gốm', 'Chậu sứ trắng', 'Chậu đá mài', 'Chậu xi măng']

const BADGE_STYLE = {
  'Bán chạy': 'bg-terracotta text-on-tertiary',
  'Mới': 'bg-primary-container text-on-primary-container',
  'Giảm giá': 'bg-error-container text-on-error-container',
  'Phổ biến': 'bg-gold-container text-on-gold-container',
}

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart, updateQuantity } = useCart()
  const { currentUser } = useAuth()
  const relatedRef = useRef(null)

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [selectedPot, setSelectedPot] = useState('Chậu gốm')
  const [quantity, setQuantity] = useState(1)

  // Form đánh giá mới
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setQuantity(1)
    setNotFound(false)

    const fetchDetail = async () => {
      setLoading(true)
      try {
        const [prodRes, revRes, allRes] = await Promise.all([
          fetch(`${API_BASE}/san-pham/${id}`),
          fetch(`${API_BASE}/danh-gia/${id}`),
          fetch(`${API_BASE}/san-pham`),
        ])

        if (!prodRes.ok) {
          setNotFound(true)
          setProduct(null)
          return
        }

        const prodData = await prodRes.json()
        setProduct(prodData)
        if (prodData.chat_lieu_chau) {
          setSelectedPot(prodData.chat_lieu_chau)
        } else {
          setSelectedPot(POT_OPTIONS[0])
        }

        if (revRes.ok) {
          const revData = await revRes.json()
          setReviews(Array.isArray(revData) ? revData : [])
        }

        if (allRes.ok) {
          const allData = await allRes.json()
          if (Array.isArray(allData)) {
            const cat = (prodData.category || '').trim()
            const sameCat = allData
              .filter(
                (item) =>
                  String(item.id) !== String(prodData.id) &&
                  (!cat || (item.category || '').trim() === cat)
              )
              .slice(0, 8)
            setRelatedProducts(sameCat)
          }
        }
      } catch (err) {
        console.error('Lỗi tải chi tiết sản phẩm:', err)
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [id])

  if (loading) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 aspect-square rounded-xl bg-surface-container" />
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="h-5 w-48 bg-surface-container rounded" />
            <div className="h-12 w-3/4 bg-surface-container rounded" />
            <div className="h-8 w-40 bg-surface-container rounded" />
            <div className="h-24 w-full bg-surface-container rounded mt-4" />
          </div>
        </div>
      </main>
    )
  }

  if (notFound || !product) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-page-margin py-20 text-center flex flex-col items-center gap-4">
        <Icon name="search_off" className="text-[48px] text-primary" />
        <h1 className="font-headline text-headline-lg text-on-surface">
          Không tìm thấy sản phẩm
        </h1>
        <p className="font-body text-body-md text-on-surface-variant max-w-md">
          Sản phẩm này có thể đã ngừng kinh doanh hoặc đường dẫn không tồn tại.
        </p>
        <Link
          to="/products"
          className="px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors"
        >
          Quay lại danh sách sản phẩm
        </Link>
      </main>
    )
  }

  const stock = typeof product.so_luong_kho === 'number' ? product.so_luong_kho : 10
  const isOutOfStock = product.trang_thai === 'Hết hàng' || stock <= 0
  const maxQty = Math.max(1, stock)
  const potChoices =
    product.chat_lieu_chau && !POT_OPTIONS.includes(product.chat_lieu_chau)
      ? [product.chat_lieu_chau, ...POT_OPTIONS]
      : POT_OPTIONS
  const badgeClass =
    BADGE_STYLE[product.nhan_san_pham] || 'bg-secondary-container text-on-secondary-container'

  const addSelectedToCart = () => {
    addToCart(product)
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1)
    }
  }

  const handleAddToCart = () => {
    if (isOutOfStock) return
    addSelectedToCart()
    showToast(`Đã thêm ${quantity} "${product.ten_san_pham}" vào giỏ hàng`)
  }

  const handleBuyNow = () => {
    if (isOutOfStock) return
    addSelectedToCart()
    if (!currentUser) {
      showToast({
        type: 'info',
        title: 'Đăng nhập để hoàn tất đơn hàng',
        message: 'Sản phẩm đã được thêm vào giỏ. Đăng nhập xong sẽ chuyển thẳng tới thanh toán!',
        duration: 4000,
      })
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    navigate('/checkout')
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!currentUser) {
      showToast({
        type: 'info',
        title: 'Cần đăng nhập',
        message: 'Vui lòng đăng nhập để gửi đánh giá sản phẩm này.',
      })
      navigate('/login', { state: { from: `/products/${id}` } })
      return
    }
    setSubmittingReview(true)
    try {
      const token = sessionStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`
      const res = await fetch(`${API_BASE}/danh-gia`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          id_san_pham: product.id,
          id_nguoi_dung: currentUser.id,
          so_sao: newRating,
          noi_dung: newComment.trim(),
        }),
      })
      if (res.ok) {
        showToast('Cảm ơn bạn đã gửi đánh giá!')
        setNewComment('')
        const revRes = await fetch(`${API_BASE}/danh-gia/${product.id}`)
        if (revRes.ok) {
          const revData = await revRes.json()
          setReviews(Array.isArray(revData) ? revData : [])
        }
      } else {
        const errData = await res.json()
        showToast(errData.error || 'Không thể gửi đánh giá', 'error')
      }
    } catch {
      showToast('Lỗi kết nối khi gửi đánh giá', 'error')
    } finally {
      setSubmittingReview(false)
    }
  }

  const scrollRelated = (dir) => {
    if (relatedRef.current) {
      relatedRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' })
    }
  }

  return (
    <main className="flex-1">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Đường dẫn" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-body-md font-body text-on-surface-variant">
            <li>
              <Link to="/" className="hover:text-primary transition-colors">
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">&gt;</li>
            <li>
              <Link to="/products" className="hover:text-primary transition-colors">
                Sản phẩm
              </Link>
            </li>
            {product.category && (
              <>
                <li aria-hidden="true">&gt;</li>
                <li>
                  <Link
                    to="/products"
                    state={{ category: product.category }}
                    className="hover:text-primary transition-colors"
                  >
                    {product.category}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">&gt;</li>
            <li aria-current="page">
              <span className="font-label text-label-lg text-primary">
                {product.ten_san_pham}
              </span>
            </li>
          </ol>
        </nav>

        {/* Product Detail Split Layout */}
        <section
          aria-label="Chi tiết sản phẩm"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          {/* Left Column: Image */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant">
              <img
                src={getImageUrl(product.anh_bia)}
                alt={product.ten_san_pham}
                className="w-full h-full object-cover"
              />
              {product.nhan_san_pham && (
                <span
                  role="status"
                  className={`absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full text-label-md font-label ${badgeClass}`}
                >
                  {product.nhan_san_pham}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Info */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* SKU & Stock Status */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                Mã SKU: {product.ma_sku || `SP-${product.id}`} • Tình trạng:{' '}
                <span className={isOutOfStock ? 'text-error font-label' : 'text-secondary font-label'}>
                  {isOutOfStock
                    ? 'Hết hàng'
                    : `${product.trang_thai || 'Đang bán'} (Còn ${stock} ${product.don_vi || 'Chậu'})`}
                </span>
              </span>
            </div>

            {/* Title, Rating & Price */}
            <div className="flex flex-col gap-3 pb-5 border-b border-outline-variant">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary text-balance">
                {product.ten_san_pham}
              </h1>

              <div className="flex items-center gap-2 text-body-md text-on-surface-variant">
                <div className="flex items-center gap-0.5 text-amber-500">
                  <Icon name="star" className="text-[18px]" />
                  <span className="font-label text-label-lg text-on-surface ml-1">
                    {Number(product.diem_danh_gia_tb || 5).toFixed(1)}
                  </span>
                </div>
                <span>({product.tong_luot_danh_gia || reviews.length} đánh giá)</span>
              </div>

              <div className="flex items-baseline gap-2.5 tabular-nums flex-wrap pt-1">
                <span className="font-title text-headline-lg-mobile lg:text-headline-lg text-primary">
                  {formatVND(product.gia_ban)}
                </span>
                {product.gia_cu && Number(product.gia_cu) > Number(product.gia_ban) && (
                  <span className="font-body text-title-md text-outline line-through">
                    {formatVND(product.gia_cu)}
                  </span>
                )}
                <span className="font-body text-body-lg text-on-surface-variant">
                  / {product.don_vi || 'Chậu'}
                </span>
              </div>
            </div>

            {/* Pot Material Selector */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-on-surface">
                  Chất liệu chậu: <strong className="text-primary">{selectedPot}</strong>
                </span>
              </div>
              <div role="group" aria-label="Chọn chất liệu chậu" className="flex flex-wrap items-center gap-2.5">
                {potChoices.map((pot) => {
                  const active = selectedPot === pot
                  return (
                    <button
                      key={pot}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedPot(pot)}
                      className={`inline-flex items-center px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      {pot}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Quantity Stepper & Action Buttons */}
            <div className="flex flex-col gap-3 pt-1">
              <span className="font-label text-label-lg text-on-surface">Số lượng</span>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="inline-flex items-center justify-between border border-outline-variant bg-surface-container-lowest rounded-full px-2 py-1.5 sm:w-36 shrink-0">
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low disabled:opacity-40 transition-colors"
                  >
                    <Icon name="remove" className="text-[18px]" />
                  </button>
                  <span className="font-title text-title-md text-on-surface tabular-nums px-2">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    disabled={quantity >= maxQty || isOutOfStock}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low disabled:opacity-40 transition-colors"
                  >
                    <Icon name="add" className="text-[18px]" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-primary bg-surface-container-lowest text-primary hover:bg-secondary-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg transition-colors duration-state-change"
                >
                  <Icon name="add_shopping_cart" className="text-[18px]" />
                  <span>Thêm vào giỏ hàng</span>
                </button>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>{isOutOfStock ? 'Tạm hết hàng' : 'Mua ngay'}</span>
                </button>
              </div>
            </div>

            {/* Accordion Details */}
            <div className="mt-2 border-t border-outline-variant divide-y divide-outline-variant">
              <details open className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[8px]">
                  <span className="font-title text-title-md text-on-surface">
                    Mô tả sản phẩm
                  </span>
                  <Icon
                    name="expand_more"
                    className="text-on-surface-variant transition-transform duration-state-change group-open:rotate-180"
                  />
                </summary>
                <div className="pt-3">
                  <p className="font-body text-body-md text-on-surface-variant whitespace-pre-line text-pretty">
                    {product.mo_ta ||
                      'Cây được tuyển chọn kỹ lưỡng tại vườn ươm Aether, tán lá xanh khỏe và thuần khí hậu, phù hợp trang trí nội thất hoặc bàn làm việc.'}
                  </p>
                </div>
              </details>

              <details open className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[8px]">
                  <span className="font-title text-title-md text-on-surface">
                    Hướng dẫn chăm sóc
                  </span>
                  <Icon
                    name="expand_more"
                    className="text-on-surface-variant transition-transform duration-state-change group-open:rotate-180"
                  />
                </summary>
                <div className="pt-3 flex flex-col gap-3">
                  <p className="font-body text-body-md text-on-surface-variant whitespace-pre-line text-pretty">
                    {product.huong_dan_cham_soc ||
                      'Giữ đất ẩm vừa phải, đặt nơi có ánh sáng tán xạ nhẹ và tránh nắng gắt buổi trưa.'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 rounded-md bg-surface-container-low border border-outline-variant">
                      <span className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                        <Icon name="water_drop" className="text-[18px]" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-on-surface">Tưới nước</span>
                        <span className="font-body text-body-md text-on-surface-variant">
                          Khi bề mặt đất khô nhẹ
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-md bg-surface-container-low border border-outline-variant">
                      <span className="w-9 h-9 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                        <Icon name="wb_sunny" className="text-[18px]" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-on-surface">Ánh sáng</span>
                        <span className="font-body text-body-md text-on-surface-variant">
                          Ánh sáng tự nhiên tán xạ
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section
          aria-labelledby="heading-reviews"
          className="mt-14 pt-10 border-t border-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2
              id="heading-reviews"
              className="font-headline text-headline-md text-on-surface"
            >
              Đánh giá từ khách hàng
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Chia sẻ trải nghiệm của bạn khi chăm sóc và trưng bày chậu cây này.
            </p>

            <form
              onSubmit={handleSubmitReview}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-on-surface">Chọn số sao</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} sao`}
                      onClick={() => setNewRating(star)}
                      className={`p-0.5 ${
                        star <= newRating ? 'text-amber-500' : 'text-outline-variant'
                      }`}
                    >
                      <Icon name="star" className="text-[22px]" />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Cảm nhận của bạn về chất lượng cây và đóng gói..."
                className="w-full rounded-[8px] border border-outline-variant bg-surface-container-low text-body-md text-on-surface placeholder:text-on-surface-variant p-3 focus:border-primary focus:ring-primary"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary disabled:opacity-50 font-label text-label-lg transition-colors"
              >
                {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-3">
            {reviews.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-surface-container-low border border-outline-variant font-body text-body-md text-on-surface-variant">
                Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên chia sẻ cảm nhận nhé!
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-secondary-container text-primary flex items-center justify-center font-label text-label-md">
                        {(rev.ho_ten || 'K')[0].toUpperCase()}
                      </span>
                      <div>
                        <div className="font-title text-label-lg text-on-surface">
                          {rev.ho_ten || 'Khách hàng'}
                        </div>
                        {rev.ngay_viet && (
                          <div className="font-body text-label-sm text-outline">
                            {new Date(rev.ngay_viet).toLocaleDateString('vi-VN')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(rev.so_sao || 5)].map((_, i) => (
                        <Icon key={i} name="star" className="text-[16px]" />
                      ))}
                    </div>
                  </div>
                  {rev.noi_dung && (
                    <p className="font-body text-body-md text-on-surface-variant">
                      {rev.noi_dung}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </section>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <section
            aria-labelledby="heading-related"
            className="mt-16 pt-12 border-t border-outline-variant"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2
                  id="heading-related"
                  className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
                >
                  Sản phẩm cùng danh mục
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Những mẫu cây dễ chăm sóc và hài hòa với không gian của bạn.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollRelated(-1)}
                  aria-label="Sản phẩm trước"
                  className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-surface-container-low inline-flex items-center justify-center transition-colors"
                >
                  <Icon name="chevron_left" className="text-[20px]" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRelated(1)}
                  aria-label="Sản phẩm tiếp theo"
                  className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-surface-container-low inline-flex items-center justify-center transition-colors"
                >
                  <Icon name="chevron_right" className="text-[20px]" />
                </button>
              </div>
            </div>

            <div
              ref={relatedRef}
              className="flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
            >
              {relatedProducts.map((item) => (
                <div
                  key={item.id}
                  className="w-[260px] sm:w-[280px] shrink-0 snap-start"
                >
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetail
