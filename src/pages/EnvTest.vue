<template>
  <div class="env-test">
      <el-descriptions title="当前环境信息" border>
        <el-descriptions-item label="环境名称">{{ envInfo.env }}</el-descriptions-item>
        <el-descriptions-item label="存储前缀">{{ envInfo.storagePrefix }}</el-descriptions-item>
        <el-descriptions-item label="应用名称">{{ envInfo.appName }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>本地存储测试</el-divider>

      <el-form :model="storageForm" label-width="100px" size="large">
        <el-form-item label="键名" prop="testKey">
          <el-input v-model="testKey" placeholder="请输入键名" clearable></el-input>
        </el-form-item>
        <el-form-item label="值" prop="testValue">
          <el-input v-model="testValue" placeholder="请输入值" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveData" size="large" style="margin-right: 15px;">保存数据</el-button>
          <el-button type="success" @click="getData" size="large" style="margin-right: 15px;">获取数据</el-button>
          <el-button type="danger" @click="clearData" size="large">清空数据</el-button>
        </el-form-item>
      </el-form>

      <div v-if="storageResult" style="margin-top: 20px;">
        <el-alert :title="storageResult" type="info" show-icon center :closable="true" @close="storageResult = ''">
        </el-alert>
      </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import storage from '../utils/storage'

// 环境信息
const envInfo = reactive({
  env: import.meta.env.MODE,
  storagePrefix: '',
  appName: '桌面美化软件'
})

// 本地存储测试
const testKey = ref('test_key')
const testValue = ref('test_value')
const storageResult = ref('')
const storageForm = reactive({})


// 获取环境配置信息
const getEnvConfig = () => {
  envInfo.env = import.meta.env.MODE || 'development'
  envInfo.storagePrefix = envInfo.env === 'development' ? 'dt_dev_' : 'dt_prod_'
  envInfo.appName = '桌面美化软件'
}

// 保存数据到localStorage
const saveData = () => {
  if (testKey.value) {
    try {
      const success = storage.set(testKey.value, testValue.value)
      storageResult.value = success ? '保存成功' : '保存失败'
    } finally {
    }
  } else {
    storageResult.value = '请输入键名'
  }
}

// 从localStorage获取数据
const getData = () => {
  if (testKey.value) {
    try {
      const value = storage.get(testKey.value, '未找到数据')
      storageResult.value = `获取到值: ${value}`
    } finally {
    }
  } else {
    storageResult.value = '请输入键名'
  }
}

// 清空所有数据
const clearData = () => {
  try {
    const success = storage.clear()
    storageResult.value = success ? '清空成功' : '清空失败'
  } finally {
  }
}

// 组件挂载时获取环境信息
getEnvConfig()
</script>

<style scoped>
.env-test {
  margin: 0 auto;
  padding: 20px;
  background-color: #f5f5f5;
  height: 570px;
  margin: 0;
  overflow-y: hidden;
}
</style>