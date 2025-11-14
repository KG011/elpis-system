import axios from 'axios'
import { ElMessage } from 'element-plus'
import {
  getToken,
  getRefreshToken,
  setToken,
  setRefreshToken,
  removeToken
} from '@/utils/token'
import router from '@/router'

// 创建 Axios 实例
const request = axios.create({
  baseURL: 'http://localhost:3000', // 后端 API 基础地址
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器：添加 Token
request.interceptors.request.use(
  config => {
    console.log(
      '发送请求:',
      config.method?.toUpperCase(),
      config.url,
      config.data
    )
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：处理错误和 Token 过期
request.interceptors.response.use(
  response => {
    console.log(
      '接收响应:',
      response.config.url,
      response.status,
      response.data
    )
    return response.data
  },
  async error => {
    console.error(
      '响应错误:',
      error.config?.url,
      error.response?.status,
      error.response?.data
    )

    // 处理 401 错误（Token 过期）
    if (error.response?.status === 401) {
      // 尝试刷新 Token
      try {
        const refreshToken = getRefreshToken()
        if (refreshToken) {
          const response = await axios.post(
            'http://localhost:3000/auth/refresh',
            {
              refreshToken
            }
          )

          const { accessToken, refreshToken: newRefreshToken } = response.data
          setToken(accessToken)
          setRefreshToken(newRefreshToken)

          // 重新发送原请求
          error.config.headers.Authorization = `Bearer ${accessToken}`
          return request(error.config)
        }
      } catch (refreshError) {
        console.error('Token 刷新失败:', refreshError)
        // 刷新 Token 失败，跳转到登录页
        removeToken()
        router.push('/login')
        ElMessage.error('登录已过期，请重新登录')
      }
    }

    // 显示错误信息
    const message = error.response?.data?.message || '请求失败'
    ElMessage.error(message)

    return Promise.reject(error)
  }
)

export default request
