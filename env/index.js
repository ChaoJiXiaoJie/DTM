// Electron主进程环境配置入口
const baseConfig = require('./base')
const developmentConfig = require('./development')
const productionConfig = require('./production')

// 环境配置映射
const envConfigs = {
  development: developmentConfig,
  production: productionConfig
}

// 获取当前环境
function getCurrentEnv() {
  // 在Electron中，可以通过process.env.NODE_ENV获取环境变量
  // 在开发环境中，Vite默认会设置为development
  // 在生产环境构建时，会设置为production
  const env = process.env.NODE_ENV || baseConfig.defaultEnv
  return env
}

// 获取当前环境的配置
const currentEnv = getCurrentEnv()
const currentConfig = envConfigs[currentEnv] || envConfigs[baseConfig.defaultEnv]

// 合并基础配置和当前环境配置
const config = {
  ...baseConfig,
  ...currentConfig,
  env: currentEnv
}

module.exports = config