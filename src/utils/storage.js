import config from '../env/index'

// 存储工具类
class Storage {
  constructor() {
    // 获取当前环境的存储前缀
    this.prefix = config.storagePrefix || ''
    // 检查localStorage是否可用
    this.isSupported = this.checkLocalStorageSupport()
  }

  // 检查localStorage是否可用
  checkLocalStorageSupport() {
    try {
      const testKey = 'test_localstorage_support'
      localStorage.setItem(testKey, testKey)
      localStorage.removeItem(testKey)
      return true
    } catch (error) {
      console.error('LocalStorage is not supported:', error)
      return false
    }
  }

  // 获取带前缀的键名
  getKey(key) {
    return `${this.prefix}${key}`
  }

  // 设置存储项
  set(key, value, expireTime = null) {
    if (!this.isSupported) return false

    try {
      const data = {
        value,
        expireTime: expireTime ? Date.now() + expireTime * 1000 : null
      }
      localStorage.setItem(this.getKey(key), JSON.stringify(data))
      return true
    } catch (error) {
      console.error('Storage set error:', error)
      return false
    }
  }

  // 获取存储项
  get(key, defaultValue = null) {
    if (!this.isSupported) return defaultValue

    try {
      const item = localStorage.getItem(this.getKey(key))
      if (!item) return defaultValue

      const data = JSON.parse(item)
      // 检查是否过期
      if (data.expireTime && Date.now() > data.expireTime) {
        this.remove(key)
        return defaultValue
      }

      return data.value
    } catch (error) {
      console.error('Storage get error:', error)
      return defaultValue
    }
  }

  // 移除存储项
  remove(key) {
    if (!this.isSupported) return false

    try {
      localStorage.removeItem(this.getKey(key))
      return true
    } catch (error) {
      console.error('Storage remove error:', error)
      return false
    }
  }

  // 清空所有带前缀的存储项
  clear() {
    if (!this.isSupported) return false

    try {
      // 获取所有键名
      const keys = Object.keys(localStorage)
      // 筛选出带当前前缀的键名
      const prefixKeys = keys.filter(key => key.startsWith(this.prefix))
      // 删除所有带前缀的存储项
      prefixKeys.forEach(key => localStorage.removeItem(key))
      return true
    } catch (error) {
      console.error('Storage clear error:', error)
      return false
    }
  }

  // 获取所有带前缀的存储项
  getAll() {
    if (!this.isSupported) return {}

    try {
      const result = {}
      // 获取所有键名
      const keys = Object.keys(localStorage)
      // 筛选出带当前前缀的键名
      const prefixKeys = keys.filter(key => key.startsWith(this.prefix))
      // 解析并返回所有带前缀的存储项
      prefixKeys.forEach(key => {
        const originalKey = key.replace(this.prefix, '')
        const value = this.get(originalKey)
        if (value !== null) {
          result[originalKey] = value
        }
      })
      return result
    } catch (error) {
      console.error('Storage getAll error:', error)
      return {}
    }
  }

  // 获取存储项数量
  getLength() {
    if (!this.isSupported) return 0

    try {
      // 获取所有键名
      const keys = Object.keys(localStorage)
      // 筛选出带当前前缀的键名并返回数量
      return keys.filter(key => key.startsWith(this.prefix)).length
    } catch (error) {
      console.error('Storage getLength error:', error)
      return 0
    }
  }

  // 检查存储项是否存在
  has(key) {
    if (!this.isSupported) return false

    try {
      return localStorage.getItem(this.getKey(key)) !== null
    } catch (error) {
      console.error('Storage has error:', error)
      return false
    }
  }
}

// 创建并导出存储实例
const storage = new Storage()
export default storage