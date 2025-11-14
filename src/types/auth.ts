// 用户相关类型
export interface User {
  id: number
  name: string
  email: string
  age: number
  avatar?: string
  createdAt: string
  updatedAt: string
}

// 登录请求类型
export interface LoginRequest {
  email: string
  password: string
}

// 注册请求类型
export interface RegisterRequest {
  name: string
  email: string
  password: string
  age: number
}

// 认证响应类型
export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

// 刷新 Token 请求类型
export interface RefreshTokenRequest {
  refreshToken: string
}

// 刷新 Token 响应类型
export interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
}
