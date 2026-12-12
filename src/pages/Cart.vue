<template>
  <div class="cart">
    <h2 class="page-title">购物车</h2>

    <!-- 购物车有商品 -->
    <div v-if="!cartStore.isEmpty" class="cart-container">
      <!-- 左侧：购物车商品列表 -->
      <div class="cart-items">
        <div v-for="item in cartStore.items" :key="item.id" class="cart-item">
          <img :src="item.image" :alt="item.name" class="item-image" />
          <div class="item-details">
            <h3 class="item-name">{{ item.name }}</h3>
            <p class="item-price">¥{{ item.price.toFixed(2) }}</p>
            <div class="qty-control">
              <button class="qty-btn" @click="cartStore.decreaseQuantity(item.id)">-</button>
              <input
                type="number"
                :value="item.quantity"
                @change="handleQtyChange($event, item.id)"
                min="1"
                :max="item.stock"
              />
              <button class="qty-btn" @click="cartStore.increaseQuantity(item.id)">+</button>
            </div>
            <button class="remove-btn" @click="cartStore.removeFromCart(item.id)">删除</button>
          </div>
        </div>
      </div>

      <!-- 右侧：汇总 + 优惠券 + 结算表单 -->
      <div class="cart-summary">
        <h3>订单汇总</h3>
        <p>商品小计：¥{{ cartStore.subtotal.toFixed(2) }}</p>

        <div class="coupon-area">
          <input v-model="couponInput" placeholder="输入优惠券码" />
          <button class="coupon-btn" @click="useCoupon">使用优惠券</button>
          <button v-if="cartStore.couponCode" class="coupon-btn" @click="cartStore.removeCoupon">取消优惠券</button>
        </div>
        <p v-if="cartStore.discountAmount > 0">优惠：-¥{{ cartStore.discountAmount.toFixed(2) }}</p>
        <p class="total">合计：¥{{ cartStore.finalTotal.toFixed(2) }}</p>

        <!-- 结算表单 -->
        <div class="checkout-form">
          <h4>填写收货信息</h4>
          <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
          <input v-model="form.name" placeholder="收货人姓名" />
          <input v-model="form.phone" placeholder="手机号" />
          <input v-model="form.address" placeholder="详细地址" />
          <button class="submit-order-btn" @click="submitOrder">提交订单</button>
        </div>
      </div>
    </div>

    <!-- 购物车为空 -->
    <div v-else class="empty-cart">
      <p>购物车暂无商品</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'
import { useRouter } from 'vue-router'

const cartStore = useCartStore()
const orderStore = useOrderStore()
const router = useRouter()

const couponInput = ref('')
const errorMsg = ref('')

const form = ref({
  name: '',
  phone: '',
  address: ''
})

const handleQtyChange = (e: Event, productId: number) => {
  const target = e.target as HTMLInputElement
  if (!target) return
  const num = Number(target.value)
  cartStore.updateQuantity(productId, num)
}

const useCoupon = () => {
  const ok = cartStore.applyCoupon(couponInput.value)
  if (!ok) {
    alert('优惠券无效')
  }
}

const submitOrder = () => {
  errorMsg.value = ''
  if (!form.value.name.trim() || !form.value.phone.trim() || !form.value.address.trim()) {
    errorMsg.value = '请填写完整收货信息！'
    return
  }
  if (cartStore.isEmpty) {
    errorMsg.value = '购物车为空，不能提交订单'
    return
  }

  const orderItems = cartStore.items.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity
  }))

  orderStore.createOrder(orderItems, cartStore.finalTotal, form.value.address)
  cartStore.clearCart()
  router.push({ name: 'UserCenter' })
}

defineExpose({
  couponInput,
  couponCode: cartStore.couponCode,
  useCoupon
})
</script>

<style scoped>
.cart {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.page-title {
  font-size: 28px;
  margin-bottom: 24px;
}
.cart-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}
.cart-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 12px;
}
.item-image {
  width: 100px;
  height: 100px;
  object-fit: cover;
}
.item-details {
  flex: 1;
}
.item-name {
  margin: 0 0 8px;
}
.item-price {
  color: #f56c6c;
  margin: 0 0 8px;
}
.qty-control {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-bottom: 8px;
}
.qty-control input {
  width: 60px;
  text-align: center;
}
/* 数量加减按钮 白底黑字 */
.qty-btn {
  background: #ffffff;
  color: #000000;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  padding: 6px 12px;
}
.remove-btn {
  color: #f56c6c;
  border: none;
  background: none;
  cursor: pointer;
}
.cart-summary {
  background: #fff;
  border: 1px solid #eee;
  padding: 20px;
  border-radius: 8px;
  align-self: start;
  position: sticky;
  top: 20px;
}
.coupon-area {
  display: flex;
  gap: 8px;
  margin: 12px 0;
  flex-wrap: wrap;
}
/* 优惠券按钮：白底黑字 */
.coupon-btn {
  background: #ffffff;
  color: #000000;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  padding: 10px;
}
.total {
  font-weight: bold;
  font-size: 18px;
}
.checkout-form {
  margin-top: 20px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}
.checkout-form input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  margin: 6px 0;
}
.error {
  color: red;
  margin: 4px 0;
}
.submit-order-btn {
  width: 100%;
  padding: 10px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.empty-cart {
  text-align: center;
  padding: 60px 0;
  color: #888;
}
</style>
