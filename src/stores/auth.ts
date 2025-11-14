import { defineStore } from 'pinia'
import { login, register, refreshToken, logout as apiLogout } from '@/api/auth'
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth'
import {
  setToken,
  setRefreshToken,
  clearTokens,
  getToken,
  getRefreshToken
} from '@/utils/token'
import { startTokenRefresh, stopTokenRefresh } from '@/utils/autoRefresh'

interface AuthState {
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    isAuthenticated: !!getToken(),
    loading: false,
    error: null
  }),

  actions: {
    // 用户登录
    async login(credentials: LoginRequest): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const response: AuthResponse = await login(credentials)

        // 保存 Token
        this.setTokens(response.accessToken, response.refreshToken)

        // 更新状态
        this.isAuthenticated = true

        // 启动 Token 自动刷新
        startTokenRefresh()

        return true
      } catch (error: any) {
        this.error = error.response?.data?.message || '登录失败'
        return false
      } finally {
        this.loading = false
      }
    },

    // 用户注册
    async register(userData: RegisterRequest): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const response: AuthResponse = await register(userData)

        // 保存 Token
        this.setTokens(response.accessToken, response.refreshToken)

        // 更新状态
        this.isAuthenticated = true

        // 启动 Token 自动刷新
        startTokenRefresh()

        return true
      } catch (error: any) {
        this.error = error.response?.data?.message || '注册失败'
        return false
      } finally {
        this.loading = false
      }
    },

    // 刷新 Token
    async refreshAccessToken(): Promise<boolean> {
      const refreshTk = getRefreshToken()
      if (!refreshTk) {
        return false
      }

      try {
        const response = await refreshToken({ refreshToken: refreshTk })

        // 保存新 Token
        this.setTokens(response.accessToken, response.refreshToken)

        return true
      } catch (error: any) {
        this.error = error.response?.data?.message || '刷新 Token 失败'
        // 刷新失败，清除 Token
        this.clearAuthState()
        return false
      }
    },

    // 用户登出
    async logout(): Promise<void> {
      this.loading = true

      try {
        await apiLogout()
      } finally {
        // 清除 Token 和状态
        this.clearAuthState()
        this.loading = false
      }
    },

    // 初始化认证状态
    initAuth(): void {
      const token = getToken()
      this.isAuthenticated = !!token

      // 如果已认证，启动 Token 自动刷新
      if (this.isAuthenticated) {
        startTokenRefresh()
      }
    },

    // 设置 Token
    setTokens(accessToken: string, refreshToken: string): void {
      setToken(accessToken)
      setRefreshToken(refreshToken)
    },

    // 清除认证状态
    clearAuthState(): void {
      clearTokens()
      this.isAuthenticated = false
      stopTokenRefresh() // 停止 Token 自动刷新
    }
  }
})
