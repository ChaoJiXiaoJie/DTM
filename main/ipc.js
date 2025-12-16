const { ipcMain, app } = require('electron');

// 导入封装的存储工具
const store = require('../utils/electron-store');

// 导入窗口管理器
const windows = require('./windows');

// 注册所有IPC处理程序
function registerIpcHandlers() {
  // IPC通信：更新桌面配置
  ipcMain.handle('desktop-config:update', async (event, config) => {
    try {
      // 检查配置是否有效
      if (!config) {
        throw new Error('无效的配置参数');
      }
      
      // 尝试保存配置
      const saveResult = store.set('desktopConfig', config);
      if (!saveResult) {
        throw new Error('配置保存失败');
      }
      
      // 广播配置更新到所有桌面窗口
      const windowsObj = windows.getWindows();
      if (!windowsObj) {
        console.warn('获取窗口对象失败');
      } else {
        const { desktopWindow } = windowsObj;
        if (desktopWindow) {
          if (desktopWindow.isDestroyed()) {
            console.warn('桌面窗口已销毁，无法发送配置更新');
          } else {
            desktopWindow.webContents.send('desktop-config:updated', config);
          }
        } else {
          console.warn('桌面窗口不存在，无法发送配置更新');
        }
      }
      
      return { success: true, message: '配置更新成功' };
    } catch (error) {
      console.error('更新桌面配置失败:', error);
      // 抛出包含详细信息的错误
      throw new Error(`配置更新失败: ${error.message}`);
    }
  });

  // IPC通信：获取当前配置
  ipcMain.handle('desktop-config:get', async () => {
    try {
      const config = store.get('desktopConfig', {
        elements: [],
        opacity: 0.8,
        interactive: true,
        elementCount: 15,
      });
      return config;
    } catch (error) {
      console.error('获取桌面配置失败:', error);
      throw new Error('配置获取失败');
    }
  });

  // IPC通信：获取开机自启动状态
  ipcMain.handle('startup-status:get', async () => {
    try {
      return store.get('startup', false);
    } catch (error) {
      console.error('获取开机自启动状态失败:', error);
      throw new Error('获取开机自启动状态失败');
    }
  });

  // IPC通信：设置开机自启动状态
  ipcMain.handle('startup-status:set', async (event, status) => {
    try {
      app.setLoginItemSettings({
        openAtLogin: status
      });
      store.set('startup', status);
      return { success: true, message: '开机自启动设置成功' };
    } catch (error) {
      console.error('设置开机自启动状态失败:', error);
      throw new Error('设置开机自启动状态失败');
    }
  });

  // IPC通信：获取环境配置信息
  ipcMain.handle('env-config:get', async () => {
    try {
      const config = require('../env/index');
      return {
        env: config.env,
        storagePrefix: config.storagePrefix,
        storageName: config.storageName,
        appName: config.appName
      };
    } catch (error) {
      console.error('获取环境配置失败:', error);
      throw new Error('获取环境配置失败');
    }
  });

  // IPC通信：设置Electron Store数据
  ipcMain.handle('electron-store:set', async (event, key, value) => {
    try {
      store.set(key, value);
      return { success: true, message: '数据存储成功' };
    } catch (error) {
      console.error('设置存储数据失败:', error);
      throw new Error('数据存储失败');
    }
  });
}

module.exports = {
  registerIpcHandlers
};
