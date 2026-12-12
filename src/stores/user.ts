import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: number
  name: string
  email: string
  phone: string
  address: string
}

export const useUserStore = defineStore('user', () => {
  // 初始化：从本地读取
  const storedUser = localStorage.getItem('user')
  const storedFlag = localStorage.getItem('isLoggedIn') === 'true'

  // State
  const isLoggedIn = ref(storedFlag)
  const user = ref<User | null>(storedUser ? JSON.parse(storedUser) : null)

  // Getters
  const userName = computed(() => {
    return user.value?.name || '游客'
  })

  const userEmail = computed(() => {
    return user.value?.email || ''
  })

  const isAuthenticated = computed(() => {
    return isLoggedIn.value && user.value !== null
  })

  // Actions
  const login = (username: string, password: string) => {
    if (username.trim() && password.trim()) {
      isLoggedIn.value = true
      user.value = {
        id: 1,
        name: username,
        email: `${username}@example.com`,
        phone: '13800138000',
        address: '北京市朝阳区'
      }
      // 保存到本地
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('user', JSON.stringify(user.value))
      return true
    }
    return false
  }

  const logout = () => {
    isLoggedIn.value = false
    user.value = null
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('user')
  }

  const register = (username: string, email: string, password: string) => {
    if (username.trim() && email.trim() && password.trim()) {
      isLoggedIn.value = true
      user.value = {
        id: 2,
        name: username,
        email,
        phone: '',
        address: ''
      }
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('user', JSON.stringify(user.value))
      return true
    }
    return false
  }

  const updateProfile = (updates: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...updates }
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }

  return {
    isLoggedIn,
    user,
    userName,
    userEmail,
    isAuthenticated,
    login,
    logout,
    register,
    updateProfile
  }
})
