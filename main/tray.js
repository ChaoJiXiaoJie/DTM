const { Tray, Menu } = require('electron');
const path = require('path');

// 导入封装的存储工具
const store = require('../utils/electron-store');

// 全局变量
let tray = null;

// 创建系统托盘
function createTray(windowFunctions) {
  // 使用默认图标，用户可以替换为自定义图标
  const trayIconPath = path.resolve(__dirname, '../src/assets/tray-icon.png');
  tray = new Tray(trayIconPath);
  
  // 获取当前环境
  const isDevEnvironment = process.env.NODE_ENV === 'development';
  
  // 构建菜单的函数
  const buildMenu = () => {
    // 创建菜单项模板
    const menuTemplate = [
      {
        label: '显示配置',
        click: () => windowFunctions.createConfigWindow()
      }
    ];
    
    // 测试环境下显示开发相关选项
    if (isDevEnvironment) {
      menuTemplate.push({
        label: '显示环境测试',
        click: () => windowFunctions.createEnvTestWindow()
      });
      
      // 添加控制Desktop显示/隐藏的菜单项
      menuTemplate.push({
        label: '显示桌面',
        type: 'checkbox',
        checked: windowFunctions.getDesktopVisibility(),
        click: () => {
          windowFunctions.toggleDesktopVisibility();
          // 重新构建菜单以更新状态
          const newMenu = Menu.buildFromTemplate(buildMenu());
          tray.setContextMenu(newMenu);
        }
      });
    }
    
    menuTemplate.push(
      {
        label: '开机自启动',
        type: 'checkbox',
        checked: store.get('startup', false),
        click: (menuItem) => {
          const { app } = require('electron');
          app.setLoginItemSettings({
            openAtLogin: menuItem.checked
          });
          store.set('startup', menuItem.checked);
        }
      },
      {
        label: '退出',
        click: () => {
          const { app } = require('electron');
          app.quit();
        }
      }
    );
    
    return menuTemplate;
  };
  
  // 构建初始菜单
  const contextMenu = Menu.buildFromTemplate(buildMenu());

  tray.setToolTip('桌面美化软件');
  tray.setContextMenu(contextMenu);
}

module.exports = {
  createTray
};
