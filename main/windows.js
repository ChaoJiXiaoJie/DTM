const { BrowserWindow } = require('electron');

// 全局变量
let desktopWindow;
let configWindow;
let envTestWindow;

// 跟踪Desktop窗口显示状态
let isDesktopVisible = true;

// 创建桌面窗口函数
function createDesktopWindow() {
  // 获取屏幕尺寸
  const { screen } = require('electron');
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;

  // 创建桌面窗口
  desktopWindow = new BrowserWindow({
    width: width,
    height: height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    resizable: false,
    fullscreen: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    focusable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      disableDialogs: true,
      disableHtmlFullscreenWindowResize: true
    }
  });

  // 加载桌面页面
  if (process.env.NODE_ENV === 'development') {
    desktopWindow.loadURL('http://localhost:5173/desktop.html');
  } else {
    desktopWindow.loadFile('dist/desktop.html');
  }

  // 设置窗口层级为桌面背景
  if (process.platform === 'darwin') {
    desktopWindow.setAlwaysOnTop(true, 'desktop');
    desktopWindow.setVisibleOnAllWorkspaces(true);
    desktopWindow.setFullScreenable(false);
    desktopWindow.setIgnoreMouseEvents(true, { forward: true });
  }

  // 关闭窗口时的处理
  desktopWindow.on('closed', () => {
    desktopWindow = null;
  });
}

// 创建配置窗口函数
function createConfigWindow() {
  // 如果窗口已存在则聚焦
  if (configWindow) {
    configWindow.focus();
    return;
  }

  // 创建配置窗口
  configWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: '桌面美化配置',
    resizable: false,
    maximizable: false,
    minimizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  // 加载配置页面
  if (process.env.NODE_ENV === 'development') {
    configWindow.loadURL('http://localhost:5173/config.html');
  } else {
    configWindow.loadFile('dist/config.html');
  }

  // 关闭窗口时的处理
  configWindow.on('closed', () => {
    configWindow = null;
  });
}

// 创建环境测试窗口函数
function createEnvTestWindow() {
  // 如果窗口已存在则聚焦
  if (envTestWindow) {
    envTestWindow.focus();
    return;
  }

  // 创建环境测试窗口
  envTestWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: '环境测试',
    resizable: false,
    maximizable: false,
    minimizable: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  // 加载环境测试页面
  if (process.env.NODE_ENV === 'development') {
    envTestWindow.loadURL('http://localhost:5173/env-test.html');
  } else {
    envTestWindow.loadFile('dist/env-test.html');
  }

  // 关闭窗口时的处理
  envTestWindow.on('closed', () => {
    envTestWindow = null;
  });
}

// 切换Desktop窗口显示/隐藏状态
function toggleDesktopVisibility() {
  if (desktopWindow) {
    isDesktopVisible = !isDesktopVisible;
    if (isDesktopVisible) {
      desktopWindow.show();
    } else {
      desktopWindow.hide();
    }
  }
  return isDesktopVisible;
}

// 获取Desktop窗口显示状态
function getDesktopVisibility() {
  return isDesktopVisible;
}

// 获取当前窗口实例
function getWindows() {
  return { desktopWindow, configWindow, envTestWindow };
}

module.exports = {
  createDesktopWindow,
  createConfigWindow,
  createEnvTestWindow,
  toggleDesktopVisibility,
  getDesktopVisibility,
  getWindows
};
