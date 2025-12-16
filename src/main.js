import { createApp } from 'vue'
import 'element-plus/dist/index.css'
import elementPlus from 'element-plus'

// 根据当前页面URL决定挂载哪个组件
const pathname = window.location.pathname
const isConfigPage = pathname.endsWith('config.html')
const isEnvTestPage = pathname.endsWith('env-test.html')

if (isConfigPage) {
  // 挂载配置组件
  import('./assets/global.css')
  import('./pages/Config.vue').then(module => {
    const app = createApp(module.default)
    app.use(elementPlus)
    app.mount('#app')
  })
} else if (isEnvTestPage) {
  // 挂载环境测试组件
  import('./assets/global.css')
  import('./pages/EnvTest.vue').then(module => {
    const app = createApp(module.default)
    app.use(elementPlus)
    app.mount('#app')
  })
} else {
  // 挂载桌面组件
  import('./pages/Desktop.vue').then(module => {
    const app = createApp(module.default)
    app.use(elementPlus)
    app.mount('#app')
  })
}
