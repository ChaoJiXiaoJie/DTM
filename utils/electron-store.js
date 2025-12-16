// Electron主进程存储工具类
const Store = require('electron-store');
const config = require('../env/index');

// 创建存储实例
const store = new Store({
  name: config.storageName || 'desktop_beautifier',
  // 可以根据需要添加更多配置
  defaults: {
    desktopConfig: {
      opacity: 0.8,
      interactive: true,
    },
    startup: false
  }
});

// 存储工具类
class ElectronStore {
  constructor() {
    this.store = store;
  }

  // 设置存储项
  set(key, value) {
    try {
      this.store.set(key, value);
      return true;
    } catch (error) {
      console.error('ElectronStore set error:', error);
      return false;
    }
  }

  // 获取存储项
  get(key, defaultValue = null) {
    try {
      return this.store.get(key, defaultValue);
    } catch (error) {
      console.error('ElectronStore get error:', error);
      return defaultValue;
    }
  }

  // 移除存储项
  remove(key) {
    try {
      this.store.delete(key);
      return true;
    } catch (error) {
      console.error('ElectronStore remove error:', error);
      return false;
    }
  }

  // 清空所有存储项
  clear() {
    try {
      this.store.clear();
      return true;
    } catch (error) {
      console.error('ElectronStore clear error:', error);
      return false;
    }
  }

  // 获取所有存储项
  getAll() {
    try {
      return this.store.store;
    } catch (error) {
      console.error('ElectronStore getAll error:', error);
      return {};
    }
  }

  // 检查存储项是否存在
  has(key) {
    try {
      return this.store.has(key);
    } catch (error) {
      console.error('ElectronStore has error:', error);
      return false;
    }
  }

  // 获取当前环境信息
  getEnvInfo() {
    return {
      env: config.env,
      storageName: config.storageName
    };
  }
}

// 导出单例实例
module.exports = new ElectronStore();