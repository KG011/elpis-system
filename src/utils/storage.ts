// 本地存储工具函数

// 获取本地存储数据
export function getStorageItem<T>(key: string, defaultValue?: T): T | null {
  try {
    const item = localStorage.getItem(key)
    if (item === null) {
      return defaultValue || null
    }
    return JSON.parse(item) as T
  } catch (error) {
    console.error(`Error getting item from localStorage: ${key}`, error)
    return defaultValue || null
  }
}

// 设置本地存储数据
export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error setting item to localStorage: ${key}`, error)
  }
}

// 移除本地存储数据
export function removeStorageItem(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing item from localStorage: ${key}`, error)
  }
}

// 清除所有本地存储数据
export function clearStorage(): void {
  try {
    localStorage.clear()
  } catch (error) {
    console.error('Error clearing localStorage', error)
  }
}
