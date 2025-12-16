const { app } = require('electron');

// 导入封装的存储工具
const store = require('./utils/electron-store');

// 导入拆分的模块
const windows = require('./main/windows');
const tray = require('./main/tray');
const ipc = require('./main/ipc');

// 应用准备就绪时执行
app.on('ready', () => {
  // 创建窗口
  windows.createDesktopWindow();
  
  // 创建系统托盘，传递窗口创建函数
  tray.createTray({
    createConfigWindow: windows.createConfigWindow,
    createEnvTestWindow: windows.createEnvTestWindow,
    toggleDesktopVisibility: windows.toggleDesktopVisibility,
    getDesktopVisibility: windows.getDesktopVisibility
  });

  // 注册IPC处理程序
  ipc.registerIpcHandlers();

  // 恢复开机自启动设置
  const startup = store.get('startup', false);
  if (startup) {
    app.setLoginItemSettings({
      openAtLogin: true
    });
  }
});

// 所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 激活应用时的处理
app.on('activate', () => {
  const { desktopWindow } = windows.getWindows();
  if (desktopWindow === null) {
    windows.createDesktopWindow();
  }
});

