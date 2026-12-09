import { createContext, useState, useContext, useEffect, useRef } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export const useCart = () => useContext(CartContext)

function parseCartSafely(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (err) {
    console.error('Lỗi tải giỏ hàng:', err)
    return []
  }
}

function mergeCartItems(baseItems, incomingItems) {
  const merged = [...baseItems]
  for (const guestItem of incomingItems) {
    if (!guestItem || guestItem.id == null) continue
    const idx = merged.findIndex((item) => item.id === guestItem.id)
    if (idx >= 0) {
      merged[idx] = {
        ...merged[idx],
        quantity: (Number(merged[idx].quantity) || 0) + (Number(guestItem.quantity) || 1),
      }
    } else {
      merged.push({
        ...guestItem,
        quantity: Number(guestItem.quantity) || 1,
      })
    }
  }
  return merged
}

export const CartProvider = ({ children }) => {
  const { currentUser } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const loadedKeyRef = useRef(null)

  // Khóa để lưu trữ trong localStorage (phân biệt theo user)
  const cartKey = currentUser ? `cart_${currentUser.id}` : 'cart_guest'

  // 1. Tải giỏ hàng khi khởi tạo hoặc khi đổi user (tự động gộp cart_guest khi đăng nhập)
  useEffect(() => {
    let nextItems = parseCartSafely(localStorage.getItem(cartKey))

    if (currentUser) {
      const guestItems = parseCartSafely(localStorage.getItem('cart_guest'))
      if (guestItems.length > 0) {
        nextItems = mergeCartItems(nextItems, guestItems)
        localStorage.setItem(cartKey, JSON.stringify(nextItems))
        localStorage.removeItem('cart_guest')
      }
    }

    loadedKeyRef.current = cartKey
    setCartItems(nextItems)
  }, [cartKey, currentUser])

  // 2. Lưu giỏ hàng mỗi khi có thay đổi (chỉ ghi sau khi đã load đúng cartKey)
  useEffect(() => {
    if (loadedKeyRef.current !== cartKey) return
    if (cartItems.length > 0 || localStorage.getItem(cartKey)) {
      localStorage.setItem(cartKey, JSON.stringify(cartItems))
    }
  }, [cartItems, cartKey])

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cartItems.reduce((total, item) => total + item.gia_ban * item.quantity, 0)

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const updateQuantity = (id, amount) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQuantity = item.quantity + amount
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item
        }
        return item
      })
    )
  }

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => {
    setCartItems([])
    localStorage.removeItem(cartKey)
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
