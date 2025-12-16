<template>
  <div class="config-container">
    <h1>桌面美化配置</h1>

    <div class="section">
      <h2>基本设置</h2>
      
      <div class="control-group">
        <label for="opacity-slider">透明度: <span id="opacity-value">{{ Math.round(config.opacity * 100) }}%</span></label>
        <input 
          type="range" 
          id="opacity-slider" 
          min="10" 
          max="100" 
          :value="Math.round(config.opacity * 100)"
          @input="updateOpacity"
        >
      </div>

      <div class="control-group">
        <label class="checkbox-label">
          <input 
            type="checkbox" 
            id="interactive-checkbox" 
            v-model="config.interactive"
            @change="updateConfig"
          >
          启用元素交互
        </label>
      </div>
    </div>

    <div class="section">
      <h2>高级设置</h2>
      
      <div class="control-group">
        <label class="checkbox-label">
          <input 
            type="checkbox" 
            id="startup-checkbox" 
            v-model="startupEnabled"
            @change="updateStartupStatus"
          >
          开机自启动
        </label>
      </div>
    </div>

    <div class="button-group">
      <button class="secondary-button" @click="resetSettings">重置默认</button>
    </div>

    <div class="status-message" :class="status.type" v-if="status.show">
      {{ status.message }}
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
const { ipcRenderer } = require('electron')

export default {
  name: 'Config',
  setup() {
    const config = reactive({
      opacity: 0.8,
      interactive: true,
      layoutType: 'random'
    })

    const selectedTypes = ref(['bubble', 'star', 'heart'])
    const startupEnabled = ref(false)
    const status = reactive({
      show: false,
      message: '',
      type: 'success'
    })

    // 更新透明度
  const updateOpacity = async (event) => {
    const value = parseInt(event.target.value)
    config.opacity = value / 100
    // 立即发送配置更新
    try {
      // 将reactive对象转换为普通JavaScript对象，避免序列化问题
      const plainConfig = JSON.parse(JSON.stringify(config))
      await ipcRenderer.invoke('desktop-config:update', plainConfig)
      showStatus('透明度已更新')
    } catch (error) {
      console.error('更新透明度失败:', error)
      showStatus(`更新透明度失败: ${error.message}`, 'error')
    }
  }

  // 通用配置更新函数
  const updateConfig = async () => {
    // 立即发送配置更新
    try {
      // 将reactive对象转换为普通JavaScript对象，避免序列化问题
      const plainConfig = JSON.parse(JSON.stringify(config))
      await ipcRenderer.invoke('desktop-config:update', plainConfig)
      showStatus('配置已更新')
    } catch (error) {
      console.error('更新配置失败:', error)
      // 显示更详细的错误信息
      showStatus(`更新配置失败: ${error.message}`, 'error')
    }
  }

  // 切换元素类型
  const toggleElementType = async (type) => {
    const index = selectedTypes.value.indexOf(type)
    if (index === -1) {
      selectedTypes.value.push(type)
    } else {
      // 至少保留一种类型
      if (selectedTypes.value.length > 1) {
        selectedTypes.value.splice(index, 1)
      } else {
        showStatus('至少需要选择一种元素类型', 'error')
        return
      }
    }
    // 立即发送配置更新
    try {
      // 将reactive对象转换为普通JavaScript对象，避免序列化问题
      const plainConfig = JSON.parse(JSON.stringify(config))
      await ipcRenderer.invoke('desktop-config:update', plainConfig)
      showStatus('元素类型已更新')
    } catch (error) {
      console.error('更新元素类型失败:', error)
      showStatus(`更新元素类型失败: ${error.message}`, 'error')
    }
  }

    // 显示状态消息
    const showStatus = (message, type = 'success') => {
      status.message = message
      status.type = type
      status.show = true
      
      setTimeout(() => {
        status.show = false
      }, 3000)
    }



    // 重置默认设置
  const resetSettings = async () => {
    config.opacity = 0.8
    config.interactive = true
    config.layoutType = 'random'
    selectedTypes.value = ['bubble', 'star', 'heart']
    
    // 应用重置后的配置
    try {
      // 将reactive对象转换为普通JavaScript对象，避免序列化问题
      const plainConfig = JSON.parse(JSON.stringify(config))
      await ipcRenderer.invoke('desktop-config:update', plainConfig)
      showStatus('已重置为默认设置')
    } catch (error) {
      console.error('重置配置失败:', error)
      showStatus(`重置配置失败: ${error.message}`, 'error')
    }
  }

  // 更新开机自启动设置
  const updateStartupStatus = async () => {
    try {
      await ipcRenderer.invoke('startup-status:set', startupEnabled.value)
      showStatus(startupEnabled.value ? '已开启开机自启动' : '已关闭开机自启动')
    } catch (error) {
      console.error('更新开机自启动设置失败:', error)
      showStatus('更新开机自启动设置失败', 'error')
    }
  }

  // 获取开机自启动状态
  const loadStartupStatus = async () => {
    try {
      const status = await ipcRenderer.invoke('startup-status:get')
      startupEnabled.value = status
    } catch (error) {
      console.error('获取开机自启动状态失败:', error)
    }
  }

  // 获取初始配置
  const loadInitialConfig = async () => {
    try {
      const initialConfig = await ipcRenderer.invoke('desktop-config:get')
      if (initialConfig) {
        Object.assign(config, initialConfig)
      }
    } catch (error) {
      console.error('获取初始配置失败:', error)
    }
  }

    // 组件挂载
    onMounted(async () => {
      await Promise.all([
        loadInitialConfig(),
        loadStartupStatus()
      ])
    })

    return {
      config,
      selectedTypes,
      startupEnabled,
      status,
      updateOpacity,
      toggleElementType,
      resetSettings,
      updateStartupStatus,
      updateConfig
    }
  }
}
</script>

<style scoped>
.config-container {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  margin: 0;
  padding: 20px;
  background-color: #f5f5f7;
  color: #1d1d1f;
  overflow-y: auto;
  height: 570px;
}

.section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.control-group {
  margin-bottom: 15px;
}

.control-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.control-group input[type="range"] {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  -webkit-appearance: none;
}

.control-group input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #0071e3;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #0071e3;
  cursor: pointer;
  border: none;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
}

.control-group input[type="checkbox"] {
  margin-right: 8px;
  transform: scale(1.2);
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.element-preview {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border: 2px solid transparent;
}

.element-preview:hover {
  transform: scale(1.05);
}

.element-preview.selected {
  border-color: #0071e3;
  box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.2);
}

.bubble-preview {
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(0, 123, 255, 0.3));
  box-shadow: 0 0 15px rgba(0, 123, 255, 0.5);
}

.star-preview {
  background: radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.9), rgba(255, 165, 0, 0.6));
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.7);
}

.heart-preview {
  background: radial-gradient(circle at 30% 30%, rgba(255, 105, 180, 0.8), rgba(255, 0, 0, 0.4));
  clip-path: path('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
  box-shadow: 0 0 15px rgba(255, 105, 180, 0.6);
}

.button-group {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

button {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.primary-button {
  background-color: #0071e3;
  color: white;
}

.primary-button:hover {
  background-color: #005bb5;
}

.secondary-button {
  background-color: #f5f5f7;
  color: #1d1d1f;
  border: 1px solid #ddd;
}

.secondary-button:hover {
  background-color: #e8e8ed;
}

.status-message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 6px;
  font-size: 14px;
  text-align: center;
  display: none;
}

.status-message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
  display: block;
}

.status-message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  display: block;
}
</style>