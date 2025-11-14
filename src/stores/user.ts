import { defineStore } from 'pinia'
import { getUserInfo } from '@/api/auth'
import type { User } from '@/types/auth'

interface UserState {
  user: User | null
  loading: boolean
  error: string | null
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    loading: false,
    error: null
  }),

  actions: {
    // 获取用户信息
    async fetchUserInfo(): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const response = await getUserInfo()
        this.user = response.user
        return true
      } catch (error: any) {
        this.error = error.response?.data?.message || '获取用户信息失败'
        return false
      } finally {
        this.loading = false
      }
    },

    // 清除用户信息
    clearUser(): void {
      this.user = null
      this.error = null
    }
  }
})
