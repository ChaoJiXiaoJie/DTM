import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import ElementPlus from 'unplugin-element-plus/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), ElementPlus()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        desktop: path.resolve(__dirname, 'desktop.html'),
        config: path.resolve(__dirname, 'config.html'),
        envTest: path.resolve(__dirname, 'env-test.html')
      }
    }
  }
})