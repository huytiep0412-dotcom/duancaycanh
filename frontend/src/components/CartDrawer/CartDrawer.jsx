import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { formatVND, getImageUrl } from '../../utils/format'
import { showToast } from '../Toast/Toast'
import Icon from '../Icon/Icon'

function CartDrawer() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeItem,
  } = useCart()

  useEffect(() => {
    if (!isCartOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isCartOpen, setIsCartOpen])

  const handleCheckout = () => {
    if (!currentUser) {
      showToast({
        type: 'info',
        title: 'Cần đăng nhập để thanh toán',
        message: 'Giỏ hàng của bạn đã được giữ nguyên. Đăng nhập xong sẽ quay lại trang thanh toán ngay!',
        duration: 4200,
      })
      setIsCartOpen(false)
      navigate('/login', { state: { from: '/checkout' } })
      return
    }

    if (cartItems.length === 0) return

    setIsCartOpen(false)
    navigate('/checkout')
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-[2px]"
          />

          <Motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            aria-label="Giỏ hàng của bạn"
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-surface border-l border-outline-variant shadow-2xl flex flex-col"
          >
        <div className="px-6 py-5 border-b border-outline-variant bg-surface-container-lowest flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Icon name="shopping_bag" className="text-[22px] text-primary" />
            <h2 className="font-headline text-headline-md text-primary">
              Giỏ hàng ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng giỏ hàng"
            onClick={() => setIsCartOpen(false)}
            className="w-9 h-9 rounded-full hover:bg-surface-container-low inline-flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
          >
            <Icon name="close" className="text-[22px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
              <div className="w-16 h-16 rounded-full bg-secondary-container text-primary flex items-center justify-center">
                <Icon name="shopping_bag" className="text-[32px]" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-title text-title-md text-on-surface">
                  Giỏ hàng của bạn đang trống
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  Khám phá các chậu cây xanh mát cho không gian sống của bạn.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false)
                  navigate('/products')
                }}
                className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors"
              >
                Khám phá sản phẩm
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3.5 flex gap-3.5 items-start"
                >
                  <img
                    src={getImageUrl(item.anh_bia)}
                    alt={item.ten_san_pham}
                    onClick={() => {
                      setIsCartOpen(false)
                      navigate(`/products/${item.id}`)
                    }}
                    className="w-20 h-20 rounded-[8px] object-cover bg-surface-container-low border border-outline-variant shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => {
                          setIsCartOpen(false)
                          navigate(`/products/${item.id}`)
                        }}
                        className="font-title text-title-md text-on-surface hover:text-primary cursor-pointer line-clamp-2"
                      >
                        {item.ten_san_pham}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Xóa ${item.ten_san_pham}`}
                        className="text-on-surface-variant hover:text-error p-1 rounded-full hover:bg-error-container/40 transition-colors shrink-0"
                      >
                        <Icon name="delete_outline" className="text-[18px]" />
                      </button>
                    </div>

                    {item.chat_lieu_chau && (
                      <span className="font-label text-label-md text-on-surface-variant">
                        {item.chat_lieu_chau}
                      </span>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-title text-title-md text-primary tabular-nums">
                        {formatVND(item.gia_ban)}
                      </span>

                      <div className="inline-flex items-center border border-outline-variant rounded-full bg-surface-container-low">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          aria-label="Giảm số lượng"
                          className="w-7 h-7 inline-flex items-center justify-center text-on-surface hover:text-primary disabled:opacity-40"
                        >
                          <Icon name="remove" className="text-[16px]" />
                        </button>
                        <span className="px-2.5 font-label text-label-lg text-on-surface tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label="Tăng số lượng"
                          className="w-7 h-7 inline-flex items-center justify-center text-on-surface hover:text-primary"
                        >
                          <Icon name="add" className="text-[16px]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 border-t border-outline-variant bg-surface-container-lowest flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-lg text-on-surface-variant">Tổng tạm tính:</span>
            <strong className="font-title text-headline-md text-primary tabular-nums">
              {formatVND(cartTotal)}
            </strong>
          </div>
          <button
            type="button"
            disabled={cartItems.length === 0}
            onClick={handleCheckout}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-on-primary hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg transition-colors"
          >
            <span>Thanh toán ngay</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </button>
        </div>
          </Motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export default CartDrawer
