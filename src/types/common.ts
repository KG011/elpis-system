// API 响应基础类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 表单验证错误类型
export interface FormError {
  field: string
  message: string
}
