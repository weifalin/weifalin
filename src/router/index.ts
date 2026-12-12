import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 需要登录的页面，只保留结算页
const protectedRoutes = ['Checkout']

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()

  if (protectedRoutes.includes(to.name as string) && !userStore.isLoggedIn) {
    alert('请先登录')
    next('/user') // 没登录，跳个人中心页面去登录
  } else {
    next()
  }
})

router.afterEach(() => {
  window.scrollTo(0, 0)
})

export default router
