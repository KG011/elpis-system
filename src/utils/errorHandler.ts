import { ElMessage, ElNotification } from 'element-plus'

// 错误类型常量
export const ErrorType = {
  NETWORK: 'network',
  VALIDATION: 'validation',
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  SERVER: 'server',
  UNKNOWN: 'unknown'
} as const

// 错误类型
export type ErrorTypeValue = (typeof ErrorType)[keyof typeof ErrorType]

// 错误信息接口
export interface ErrorInfo {
  type: ErrorTypeValue
  message: string
  code?: string | number
  details?: any
}

// 错误处理配置
export interface ErrorHandlerOptions {
  showNotification?: boolean
  showMessage?: boolean
  logToConsole?: boolean
  duration?: number
}

// 默认配置
const defaultOptions: ErrorHandlerOptions = {
  showNotification: false,
  showMessage: true,
  logToConsole: true,
  duration: 3000
}

/**
 * 判断错误类型
 * @param error 错误对象
 * @returns 错误类型
 */
export const determineErrorType = (error: any): ErrorTypeValue => {
  // 网络错误
  if (!error.response && !error.request) {
    return ErrorType.NETWORK
  }

  // 请求已发出但没有收到响应
  if (!error.response && error.request) {
    return ErrorType.NETWORK
  }

  // 服务器响应了错误状态码
  if (error.response) {
    const status = error.response.status

    // 认证错误 (401)
    if (status === 401) {
      return ErrorType.AUTHENTICATION
    }

    // 授权错误 (403)
    if (status === 403) {
      return ErrorType.AUTHORIZATION
    }

    // 客户端请求错误 (4xx)
    if (status >= 400 && status < 500) {
      return ErrorType.VALIDATION
    }

    // 服务器错误 (5xx)
    if (status >= 500) {
      return ErrorType.SERVER
    }
  }

  return ErrorType.UNKNOWN
}

/**
 * 获取错误消息
 * @param error 错误对象
 * @param errorType 错误类型
 * @returns 错误消息
 */
export const getErrorMessage = (
  error: any,
  errorType?: ErrorTypeValue
): string => {
  const type = errorType || determineErrorType(error)

  // 优先使用服务器返回的错误消息
  if (error.response?.data?.message) {
    return error.response.data.message
  }

  // 根据错误类型返回默认消息
  switch (type) {
    case ErrorType.NETWORK:
      return '网络连接失败，请检查网络设置'
    case ErrorType.AUTHENTICATION:
      return '身份验证失败，请重新登录'
    case ErrorType.AUTHORIZATION:
      return '权限不足，无法执行此操作'
    case ErrorType.VALIDATION:
      return '请求参数有误，请检查输入内容'
    case ErrorType.SERVER:
      return '服务器内部错误，请稍后再试'
    default:
      return error.message || '发生未知错误，请稍后再试'
  }
}

/**
 * 显示错误消息
 * @param message 错误消息
 * @param options 显示选项
 */
export const showError = (
  message: string,
  options: ErrorHandlerOptions = {}
): void => {
  const config = { ...defaultOptions, ...options }

  if (config.showMessage) {
    ElMessage.error({
      message,
      duration: config.duration
    })
  }

  if (config.showNotification) {
    ElNotification.error({
      title: '错误',
      message,
      duration: config.duration
    })
  }

  if (config.logToConsole) {
    console.error('应用错误:', message)
  }
}

/**
 * 显示成功消息
 * @param message 成功消息
 * @param options 显示选项
 */
export const showSuccess = (
  message: string,
  options: ErrorHandlerOptions = {}
): void => {
  const config = { ...defaultOptions, ...options }

  if (config.showMessage) {
    ElMessage.success({
      message,
      duration: config.duration
    })
  }

  if (config.showNotification) {
    ElNotification.success({
      title: '成功',
      message,
      duration: config.duration
    })
  }

  if (config.logToConsole) {
    console.log('应用成功:', message)
  }
}

/**
 * 显示警告消息
 * @param message 警告消息
 * @param options 显示选项
 */
export const showWarning = (
  message: string,
  options: ErrorHandlerOptions = {}
): void => {
  const config = { ...defaultOptions, ...options }

  if (config.showMessage) {
    ElMessage.warning({
      message,
      duration: config.duration
    })
  }

  if (config.showNotification) {
    ElNotification.warning({
      title: '警告',
      message,
      duration: config.duration
    })
  }

  if (config.logToConsole) {
    console.warn('应用警告:', message)
  }
}

/**
 * 显示信息消息
 * @param message 信息消息
 * @param options 显示选项
 */
export const showInfo = (
  message: string,
  options: ErrorHandlerOptions = {}
): void => {
  const config = { ...defaultOptions, ...options }

  if (config.showMessage) {
    ElMessage.info({
      message,
      duration: config.duration
    })
  }

  if (config.showNotification) {
    ElNotification.info({
      title: '信息',
      message,
      duration: config.duration
    })
  }

  if (config.logToConsole) {
    console.info('应用信息:', message)
  }
}

/**
 * 处理错误
 * @param error 错误对象
 * @param options 处理选项
 * @returns 错误信息对象
 */
export const handleError = (
  error: any,
  options: ErrorHandlerOptions = {}
): ErrorInfo => {
  const errorType = determineErrorType(error)
  const errorMessage = getErrorMessage(error, errorType)

  // 显示错误消息
  showError(errorMessage, options)

  // 返回错误信息
  return {
    type: errorType,
    message: errorMessage,
    code: error.response?.status,
    details: error.response?.data
  }
}

/**
 * 全局错误处理函数
 * @param error 错误对象
 * @param vm Vue 实例
 * @param info Vue 特定的错误信息
 */
export const globalErrorHandler = (error: any, vm: any, info: string): void => {
  console.error('全局错误:', error)
  console.error('Vue 实例:', vm)
  console.error('错误信息:', info)

  // 处理错误
  handleError(error, {
    showNotification: true,
    showMessage: false,
    duration: 5000
  })
}

/**
 * 异步错误处理包装器
 * @param asyncFn 异步函数
 * @param options 错误处理选项
 * @returns 包装后的函数
 */
export const withErrorHandling = <T extends any[], R>(
  asyncFn: (...args: T) => Promise<R>,
  options: ErrorHandlerOptions = {}
) => {
  return async (...args: T): Promise<R | null> => {
    try {
      return await asyncFn(...args)
    } catch (error) {
      handleError(error, options)
      return null
    }
  }
}

/**
 * 创建带有错误处理的 API 调用
 * @param apiCall API 调用函数
 * @param options 错误处理选项
 * @returns 包装后的 API 调用函数
 */
export const createSafeApiCall = <T extends any[], R>(
  apiCall: (...args: T) => Promise<R>,
  options: ErrorHandlerOptions = {}
) => {
  return withErrorHandling(apiCall, options)
}
