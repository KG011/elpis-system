import { getToken, setToken } from './token'
import { refreshAccessToken } from '@/api/auth'

// 刷新Token的定时器
let refreshTimer: number | null = null

/**
 * 检查Token是否即将过期
 * @param token JWT Token
 * @param thresholdMinutes 提前多少分钟刷新，默认为5分钟
 * @returns 是否即将过期
 */
export const isTokenExpiringSoon = (
  token: string,
  thresholdMinutes: number = 5
): boolean => {
  if (!token) return false

  try {
    const parts = token.split('.')
    if (parts.length !== 3 || !parts[1]) return false

    const payload = JSON.parse(atob(parts[1]))
    const expirationTime = payload.exp * 1000 // 转换为毫秒
    const currentTime = Date.now()
    const thresholdTime = thresholdMinutes * 60 * 1000 // 转换为毫秒

    return expirationTime - currentTime < thresholdTime
  } catch (error) {
    console.error('解析Token失败:', error)
    return false
  }
}

/**
 * 刷新Token
 * @returns 刷新是否成功
 */
export const refreshToken = async (): Promise<boolean> => {
  try {
    const response = await refreshAccessToken()

    if (response) {
      const { accessToken, refreshToken } = response

      // 更新Token
      setToken(accessToken)
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken)
      }

      return true
    } else {
      console.error('Token刷新失败: 未知错误')
      return false
    }
  } catch (error: any) {
    console.error('Token刷新异常:', error)
    return false
  }
}

/**
 * 启动Token自动刷新
 */
export const startTokenRefresh = (): void => {
  // 清除现有的定时器
  stopTokenRefresh()

  const token = getToken()
  if (!token) return

  try {
    const parts = token.split('.')
    if (parts.length !== 3 || !parts[1]) return

    const payload = JSON.parse(atob(parts[1]))
    const expirationTime = payload.exp * 1000 // 转换为毫秒
    const currentTime = Date.now()
    const timeUntilExpiration = expirationTime - currentTime

    // 如果Token已经过期，不启动定时器
    if (timeUntilExpiration <= 0) return

    // 计算刷新时间（在Token过期前5分钟）
    const refreshTime = timeUntilExpiration - 5 * 60 * 1000

    // 如果剩余时间小于5分钟，立即刷新
    if (refreshTime <= 0) {
      refreshToken()
      return
    }

    // 设置定时器
    refreshTimer = window.setTimeout(() => {
      refreshToken()
      // 刷新成功后，启动下一次刷新
      startTokenRefresh()
    }, refreshTime)
  } catch (error) {
    console.error('启动Token刷新失败:', error)
  }
}

/**
 * 停止Token自动刷新
 */
export const stopTokenRefresh = (): void => {
  if (refreshTimer !== null) {
    clearTimeout(refreshTimer)
    refreshTimer = null
  }
}

/**
 * 初始化Token自动刷新机制
 */
export const initTokenRefresh = (): void => {
  // 监听页面可见性变化
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // 页面变为可见时，检查Token状态
      const token = getToken()
      if (token && isTokenExpiringSoon(token)) {
        refreshToken()
      }
      // 重新启动定时器
      startTokenRefresh()
    } else {
      // 页面不可见时，停止定时器
      stopTokenRefresh()
    }
  })

  // 启动初始的Token刷新
  startTokenRefresh()
}
