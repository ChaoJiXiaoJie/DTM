<template>
  <div id="desktop-container">
    <div
    v-for="element in elements"
    :key="element.id"
    :data-id="element.id"
    class="desktop-element"
    :class="`element-${element.type}`"
    :style="{
      left: `${element.x}px`,
      top: `${element.y}px`,
      opacity: element.opacity || config.opacity
    }"
    @click="handleElementClick(element.type, element.id)"
    @mouseenter="handleMouseEnter(element.id)"
    @mouseleave="handleMouseLeave(element.id)"
  >
      <div class="element-info">{{ getElementName(element.type) }}</div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
const { ipcRenderer } = require('electron')

export default {
  name: 'Desktop',
  setup() {
    const elements = ref([])
    const config = reactive({
      opacity: 0.8,
      interactive: true,
      elementCount: 15,
      elementTypes: ['bubble', 'star', 'heart'],
      layoutType: 'random'
    })
    let animationFrameId = null

    // 生成随机位置
    const getRandomPosition = () => {
      const x = Math.random() * (window.innerWidth - 150)
      const y = Math.random() * (window.innerHeight - 150)
      return { x, y }
    }

    // 获取元素名称
    const getElementName = (type) => {
      const names = {
        bubble: '气泡元素',
        star: '星星元素',
        heart: '爱心元素'
      }
      return names[type] || '美化元素'
    }

    // 处理鼠标进入
    const handleMouseEnter = (id) => {
      if (!config.interactive) return
      const element = document.querySelector(`[data-id="${id}"]`)
      if (element) {
        element.style.zIndex = 100
      }
    }

    // 处理鼠标离开
    const handleMouseLeave = (id) => {
      if (!config.interactive) return
      const element = document.querySelector(`[data-id="${id}"]`)
      if (element) {
        element.style.zIndex = 1
      }
    }

    // 处理元素点击
    const handleElementClick = (type, id) => {
      if (!config.interactive) return
      console.log(`Clicked on ${type} element with id ${id}`)
      animateElement(document.querySelector(`[data-id="${id}"]`))
    }

    // 元素动画效果
    const animateElement = (element) => {
      if (!element) return

      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }

      const startTime = Date.now()
      const duration = 600
      let currentTime = 0

      // 清除之前的过渡效果
      element.style.transition = 'none'

      const animate = () => {
        currentTime = Date.now() - startTime
        const progress = Math.min(currentTime / duration, 1)

        // 使用缓动函数
        const easeInOut = progress < 0.5 
          ? 4 * progress * progress * progress 
          : (progress - 1) * (2 * progress - 2) * (2 * progress - 2) + 1

        if (progress <= 0.5) {
          // 放大和旋转
          const scale = 1 + (0.3 * (progress * 2))
          const rotate = 360 * (progress * 2)
          element.style.transform = `scale(${scale}) rotate(${rotate}deg)`
        } else {
          // 缩小和恢复
          const scale = 1.3 - (0.3 * ((progress - 0.5) * 2))
          const rotate = 360 - (360 * ((progress - 0.5) * 2))
          element.style.transform = `scale(${scale}) rotate(${rotate}deg)`
        }

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(animate)
        }
      }

      animate()
    }

    // 初始化元素
  const initializeElements = async () => {
    if (elements.value.length === 0) {
      const newElements = []

      for (let i = 0; i < config.elementCount; i++) {
        const type = config.elementTypes[Math.floor(Math.random() * config.elementTypes.length)]
        const position = getRandomPosition()
        newElements.push({
          id: `element-${i}`,
          type: type,
          x: position.x,
          y: position.y,
          opacity: config.opacity
        })
      }

      elements.value = newElements
      try {
        await ipcRenderer.invoke('desktop-config:update', { ...config, elements: newElements })
      } catch (error) {
        console.error('更新配置失败:', error)
      }
    }
  }

    // 节流函数
    const throttle = (func, limit) => {
      let inThrottle
      return function() {
        const args = arguments
        const context = this
        if (!inThrottle) {
          func.apply(context, args)
          inThrottle = true
          setTimeout(() => inThrottle = false, limit)
        }
      }
    }

    // 窗口大小变化处理
    const handleResize = throttle(() => {
      // 重新生成元素位置
      elements.value.forEach(element => {
        const position = getRandomPosition()
        element.x = position.x
        element.y = position.y
      })
    }, 200)

    // 监听配置更新
    const handleConfigUpdate = (event, newConfig) => {
      Object.assign(config, newConfig)
      if (newConfig.elements) {
        elements.value = newConfig.elements
      } else {
        // 更新元素透明度
        elements.value.forEach(element => {
          element.opacity = config.opacity
        })
      }
    }

    // 获取初始配置
  const loadInitialConfig = async () => {
    try {
      const initialConfig = await ipcRenderer.invoke('desktop-config:get')
      if (initialConfig) {
        Object.assign(config, initialConfig)
        if (initialConfig.elements) {
          elements.value = initialConfig.elements
        } else {
          await initializeElements()
        }
      } else {
        await initializeElements()
      }
    } catch (error) {
      console.error('获取初始配置失败:', error)
      await initializeElements() // 失败时仍初始化元素
    }
  }

    // 组件挂载
    onMounted(async () => {
      await loadInitialConfig()
      window.addEventListener('resize', handleResize)
      ipcRenderer.on('desktop-config:updated', handleConfigUpdate)
    })

    // 组件卸载
    onBeforeUnmount(() => {
      window.removeEventListener('resize', handleResize)
      ipcRenderer.off('desktop-config:updated', handleConfigUpdate)
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
    })

    return {
      elements,
      config,
      handleElementClick,
      handleMouseEnter,
      handleMouseLeave,
      getElementName
    }
  }
}
</script>

<style scoped>
#desktop-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.desktop-element {
  position: absolute;
  transition: all 0.3s ease;
  cursor: pointer;
}

.desktop-element:hover {
  transform: scale(1.1);
  z-index: 100;
}

.element-bubble {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(0, 123, 255, 0.3));
  box-shadow: 0 0 20px rgba(0, 123, 255, 0.5);
}

.element-star {
  width: 80px;
  height: 80px;
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  background: radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.9), rgba(255, 165, 0, 0.6));
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.7);
}

.element-heart {
  width: 90px;
  height: 90px;
  background: radial-gradient(circle at 30% 30%, rgba(255, 105, 180, 0.8), rgba(255, 0, 0, 0.4));
  clip-path: path('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
  box-shadow: 0 0 20px rgba(255, 105, 180, 0.6);
}

.element-info {
  position: absolute;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  white-space: nowrap;
  left: 100%;
  top: 0;
  margin-left: 10px;
}

.desktop-element:hover .element-info {
  opacity: 1;
}
</style>