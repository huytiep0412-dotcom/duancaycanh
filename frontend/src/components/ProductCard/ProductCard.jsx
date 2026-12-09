import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatVND, getImageUrl } from '../../utils/format'
import { showToast } from '../Toast/Toast'
import Icon from '../Icon/Icon'

const BADGE_STYLE = {
  'Bán chạy': 'bg-terracotta text-on-tertiary',
  'Mới': 'bg-primary-container text-on-primary-container',
  'Giảm giá': 'bg-error-container text-on-error-container',
  'Phổ biến': 'bg-gold-container text-on-gold-container',
}

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const isOutOfStock =
    product.trang_thai === 'Hết hàng' ||
    (typeof product.so_luong_kho === 'number' && product.so_luong_kho <= 0)

  const categoryName = product.category || product.ten_danh_muc || 'Cây cảnh'
  const badgeClass = BADGE_STYLE[product.nhan_san_pham] || 'bg-secondary-container text-on-secondary-container'
  const rating = Number(product.diem_danh_gia_tb || 0)
  const totalReviews = Number(product.tong_luot_danh_gia || 0)

  const handleOpenDetail = () => {
    navigate(`/products/${product.id}`)
  }

  const handleAddToCart = (e) => {
    e.stopPropagation()
    if (isOutOfStock) return
    addToCart(product)
    showToast(`Đã thêm "${product.ten_san_pham}" vào giỏ hàng`)
  }

  return (
    <article
      onClick={handleOpenDetail}
      className="product-card group bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col h-full transition-shadow duration-surface-enter hover:shadow-md cursor-pointer"
    >
      <div className="relative aspect-square bg-surface-container-low overflow-hidden">
        <img
          src={getImageUrl(product.anh_bia)}
          alt={product.ten_san_pham}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
        />
        {product.nhan_san_pham && (
          <span
            role="status"
            className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full text-label-md font-label ${badgeClass}`}
          >
            {product.nhan_san_pham}
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute top-3 right-3 inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant text-label-md font-label">
            Hết hàng
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-md font-label text-secondary">{categoryName}</span>
          {product.chat_lieu_chau && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-label-md font-label">
              {product.chat_lieu_chau}
            </span>
          )}
        </div>

        <header className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors duration-state-change line-clamp-2">
            {product.ten_san_pham}
          </h3>
          {product.mo_ta && (
            <p className="font-body text-body-md text-on-surface-variant line-clamp-1">
              {product.mo_ta}
            </p>
          )}
        </header>

        {(rating > 0 || totalReviews > 0) && (
          <div className="flex items-center gap-1.5 text-label-md text-on-surface-variant">
            <Icon name="star" className="text-[16px] text-amber-500" />
            <span className="font-label text-on-surface">{rating > 0 ? rating.toFixed(1) : '5.0'}</span>
            <span>({totalReviews})</span>
            {Number(product.da_ban) > 0 && (
              <span className="text-outline">· Đã bán {product.da_ban}</span>
            )}
          </div>
        )}

        <div className="mt-auto pt-2 flex flex-col gap-3">
          <div className="flex items-baseline gap-2 tabular-nums flex-wrap">
            <span className="font-title text-title-lg text-primary">
              {formatVND(product.gia_ban)}
            </span>
            {product.gia_cu && Number(product.gia_cu) > Number(product.gia_ban) && (
              <span className="font-body text-body-md text-outline line-through">
                {formatVND(product.gia_cu)}
              </span>
            )}
            <span className="font-body text-body-md text-on-surface-variant">
              / {product.don_vi || 'Chậu'}
            </span>
          </div>

          <footer>
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isOutOfStock
                  ? 'bg-surface-container text-outline cursor-not-allowed'
                  : 'bg-primary text-on-primary hover:bg-secondary'
              }`}
            >
              <Icon name="add_shopping_cart" className="text-[18px]" />
              <span>{isOutOfStock ? 'Tạm hết hàng' : 'Thêm vào giỏ'}</span>
            </button>
          </footer>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
