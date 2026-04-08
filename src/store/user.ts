import { defineStore } from 'pinia'
import type { UserInfo } from '@/types/auth'
import { updateUserInfo } from '@/api/user'

interface AuthState {
  token: string | null
  code: string | null
  coin: number | null
  userInfo: UserInfo | null
  isLoading: boolean
}

export const useUserStore = defineStore('auth', {
  state: (): AuthState => ({
    token: localStorage.getItem('token') || null,
    userInfo: null,
    coin: 0,
    code: localStorage.getItem('code') || null,
    isLoading: false
  }),
  persist: {
    enabled: true
  },

  getters: {
    isAuthenticated: state => !!state.token,
    currentUser: state => state.userInfo
  },

  actions: {
    // 只定义状态变更方法，不包含任何请求逻辑
    setToken(token: string) {
      this.token = token
      localStorage.setItem('token', token)
    },

    setCode(code: string) {
      this.code = code
      localStorage.setItem('code', code)
    },

    setUserInfo(userInfo: UserInfo) {
      this.userInfo = userInfo
    },

    updateUserInfo(userInfo: UserInfo) {
      this.userInfo = userInfo
    },

    clearAuth() {
      this.token = null
      this.code = null
      this.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('code')
    },

    setLoading(loading: boolean) {
      this.isLoading = loading
    }
  }
})
