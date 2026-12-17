import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('kingbaba-cart')) || [] } catch { return [] }
  })
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => localStorage.setItem('kingbaba-cart', JSON.stringify(items)), [items])

  const addItem = (product, options) => {
    setItems(current => {
      const key = `${product.id}-${options.color}-${options.size}`
      const found = current.find(item => item.key === key)
      if (found) return current.map(item => item.key === key ? { ...item, quantity: item.quantity + options.quantity } : item)
      return [...current, { key, product, ...options }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (key, quantity) => setItems(current => current.map(item => item.key === key ? { ...item, quantity: Math.max(1, quantity) } : item))
  const removeItem = key => setItems(current => current.filter(item => item.key !== key))
  const clearCart = () => setItems([])
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const total = useMemo(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items])

  return <CartContext.Provider value={{ items, count, total, addItem, updateQuantity, removeItem, clearCart, cartOpen, setCartOpen }}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
