// Token 存储键名
const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

// 获取 Access Token
export function getToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

// 设置 Access Token
export function setToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

// 移除 Access Token
export function removeToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
}

// 获取 Refresh Token
export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

// 设置 Refresh Token
export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token)
}

// 移除 Refresh Token
export function removeRefreshToken(): void {
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// 清除所有 Token
export function clearTokens(): void {
  removeToken()
  removeRefreshToken()
}
