import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Product } from './products'

export interface CartItem extends Product {
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  // State 修正：初始是空数组，不是 undefined
  const items = ref<CartItem[]>([])
  const couponCode = ref('')
  const availableCoupons = ref([
    { code: 'SAVE10', type: 'fixed', value: 10, minAmount: 50, desc: '满50减10' },
    { code: 'SAVE20', type: 'percent', value: 0.2, minAmount: 100, desc: '满100打8折' },
    { code: 'NEWUSER', type: 'fixed', value: 15, minAmount: 0, desc: '新用户立减15' },
  ])

  // Getters 这里就不会红了
  const cartCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const discountAmount = computed(() => {
    const c = availableCoupons.value.find(coupon => coupon.code === couponCode.value)
    if (!c) return 0
    if (subtotal.value < c.minAmount) return 0
    if (c.type === 'fixed') {
      return c.value
    } else if (c.type === 'percent') {
      return subtotal.value * c.value
    }
    return 0
  })

  const finalTotal = computed(() => {
    const res = subtotal.value - discountAmount.value
    return res > 0 ? res : 0
  })

  const isEmpty = computed(() => {
    return items.value.length === 0
  })

  // 下面所有 action 保持不变
  const addToCart = (product: Product, quantity: number = 1) => {
    const existingItem = items.value.find(item => item.id === product.id)
    if (existingItem) {
      const newQty = existingItem.quantity + quantity
      if (newQty > product.stock) {
        existingItem.quantity = product.stock
      } else {
        existingItem.quantity += quantity
      }
    } else {
      const realQty = Math.min(quantity, product.stock)
      items.value.push({
        ...product,
        quantity: realQty
      })
    }
  }

  const removeFromCart = (productId: number) => {
    const index = items.value.findIndex(item => item.id === productId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  const updateQuantity = (productId: number, quantity: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && quantity > 0) {
      if (quantity > item.stock) {
        item.quantity = item.stock
      } else {
        item.quantity = quantity
      }
    }
  }

  const increaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && item.quantity < item.stock) {
      item.quantity++
    }
  }

  const decreaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && item.quantity > 1) {
      item.quantity--
    }
  }

  const clearCart = () => {
    items.value = []
    couponCode.value = ''
  }

  const applyCoupon = (code: string): boolean => {
    const c = availableCoupons.value.find(coupon => coupon.code === code)
    if (c) {
      couponCode.value = code
      return true
    }
    return false
  }
  const removeCoupon = () => {
    couponCode.value = ''
  }

  return {
    items,
    cartCount,
    subtotal,
    discountAmount,
    finalTotal,
    isEmpty,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    applyCoupon,
    removeCoupon
  }
})
