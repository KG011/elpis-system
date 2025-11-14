import request from './request'
import { clearTokens } from '@/utils/token'
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RefreshTokenRequest,
  RefreshTokenResponse
} from '@/types/auth'

// 用户登录
export function login(data: LoginRequest): Promise<AuthResponse> {
  return request.post('/auth/login', data)
}

// 用户注册
export function register(data: RegisterRequest): Promise<AuthResponse> {
  return request.post('/auth/register', data)
}

// 刷新 Token
export function refreshToken(
  data: RefreshTokenRequest
): Promise<RefreshTokenResponse> {
  return request.post('/auth/refresh', data)
}

// 自动刷新 Token（使用本地存储的刷新令牌）
export function refreshAccessToken(): Promise<RefreshTokenResponse> {
  return request.post('/auth/refresh-token')
}

// 获取用户信息
export function getUserInfo(): Promise<{ message: string; user: any }> {
  return request.get('/auth/profile')
}

// 更新用户信息
export function updateProfile(
  data: Partial<any>
): Promise<{ message: string; user: any }> {
  return request.put('/auth/profile', data)
}

// 修改密码
export function changePassword(data: {
  currentPassword: string
  newPassword: string
}): Promise<{ message: string }> {
  return request.put('/auth/password', data)
}

// 上传头像
export function uploadAvatar(
  file: File
): Promise<{ message: string; avatarUrl: string }> {
  const formData = new FormData()
  formData.append('avatar', file)
  return request.post('/auth/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 用户登出
export function logout(): Promise<void> {
  return new Promise(resolve => {
    // 清除本地 Token
    clearTokens()
    resolve()
  })
}
