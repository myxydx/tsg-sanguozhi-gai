# STEAM_PACKAGING_GUIDE — 桌面端封装与 Steam Cloud / 成就接入指引

> **归属任务**：`SYNC_HUB TASK: 008_steam_compliance_and_packaging_prep`（Phase 4）  
> **架构铁律**：本主仓库保持 **100% 零依赖原生 JS IIFE**（**严禁**在本仓库根目录创建 `package.json` 或 `node_modules/`）。请将下述 Electron 打包工程建在**仓库外部**独立目录（例如 `../steam-wrapper/`）。

---

## 1. 外部打包工程目录结构

```text
../steam-wrapper/
├── package.json              # 仅存在于外部打包目录，不提交进游戏主仓库
├── main.js                   # Electron 主进程入口（适配 Steam Deck 1280×800 / 960×640）
├── preload.js                # 安全桥接（contextIsolation: true，暴露 Steam Cloud / 成就接口）
├── steam_cloud_adapter.js    # TSG.StorageAdapter 自定义后端示例（见第 3 节）
└── app/                      # 构建前从主仓库原样拷贝
    ├── index.html
    ├── style.css
    ├── src/
    └── assets/
```

---

## 2. 最小 Electron 打包模板（Windows `.exe` / macOS `.app` / Linux `.AppImage`）

### 2.1 `package.json`（置于 `../steam-wrapper/package.json`）

```json
{
  "name": "chronicles-of-shuhan-desktop",
  "version": "1.0.7",
  "private": true,
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "dist:win": "electron-builder --win portable nsis",
    "dist:mac": "electron-builder --mac dmg zip",
    "dist:linux": "electron-builder --linux AppImage"
  },
  "devDependencies": {
    "electron": "^32.0.0",
    "electron-builder": "^25.0.0"
  },
  "build": {
    "appId": "com.example.chronicles-of-shuhan",
    "productName": "ChroniclesOfShuHan",
    "files": [
      "main.js",
      "preload.js",
      "steam_cloud_adapter.js",
      "app/**/*"
    ],
    "win": { "target": ["nsis", "portable"] },
    "mac": { "target": ["dmg"] },
    "linux": { "target": ["AppImage"] }
  }
}
```

### 2.2 `main.js`（置于 `../steam-wrapper/main.js`）

```js
'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

const SAVE_DIR = path.join(app.getPath('userData'), 'tsg_cloud_saves');
if (!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR, { recursive: true });

const keyPath = (k) => path.join(SAVE_DIR, encodeURIComponent(String(k)) + '.json');

// 文件级同步 IPC 供 TSG.StorageAdapter 使用（Steam Auto-Cloud 可直接挂载 SAVE_DIR）
ipcMain.on('tsg-store-get', (ev, key) => {
  try {
    const p = keyPath(key);
    ev.returnValue = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  } catch (_) {
    ev.returnValue = null;
  }
});
ipcMain.on('tsg-store-set', (ev, key, value) => {
  try {
    fs.writeFileSync(keyPath(key), String(value), 'utf8');
    ev.returnValue = true;
  } catch (_) {
    ev.returnValue = false;
  }
});
ipcMain.on('tsg-store-remove', (ev, key) => {
  try {
    const p = keyPath(key);
    if (fs.existsSync(p)) fs.unlinkSync(p);
    ev.returnValue = true;
  } catch (_) {
    ev.returnValue = false;
  }
});
ipcMain.on('tsg-store-keys', (ev) => {
  try {
    ev.returnValue = fs.readdirSync(SAVE_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => decodeURIComponent(f.slice(0, -5)));
  } catch (_) {
    ev.returnValue = [];
  }
});

// 可选：接入 steamworks.js 成就解锁（未安装时安全空操作）
let steamClient = null;
try {
  const steamworks = require('steamworks.js');
  steamClient = steamworks.init(480); // 上架前替换为正式 Steam AppID
} catch (_) {
  steamClient = null;
}
ipcMain.on('tsg-steam-unlock', (ev, steamId) => {
  try {
    if (steamClient && steamClient.achievement) {
      ev.returnValue = !!steamClient.achievement.activate(String(steamId));
      return;
    }
  } catch (_) {}
  ev.returnValue = false;
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,   // Steam Deck 原生分辨率（内部 960×640 等比居中缩放）
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0E0D0C',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
```

### 2.3 `preload.js`（置于 `../steam-wrapper/preload.js`）

```js
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('TSG_DESKTOP_STORE', {
  getItem: (k) => ipcRenderer.sendSync('tsg-store-get', k),
  setItem: (k, v) => ipcRenderer.sendSync('tsg-store-set', k, v),
  removeItem: (k) => ipcRenderer.sendSync('tsg-store-remove', k),
  keys: () => ipcRenderer.sendSync('tsg-store-keys'),
  isPersistent: () => true,
});

contextBridge.exposeInMainWorld('TSG_STEAM_RUNTIME', {
  activateAchievement: (steamId) => ipcRenderer.sendSync('tsg-steam-unlock', steamId),
});
```

---

## 3. 3 步将 `TSG.StorageAdapter` 切换至 Steam Cloud（`steam_cloud_adapter.js`）

游戏内 `src/engine/save.js` 与 `src/engine/audio.js` 的全部读写已收口至 `TSG.StorageAdapter`。切换后端仅需 **3 步**：

### 第 1 步：编写 `steam_cloud_adapter.js`

```js
(function () {
  if (!window.TSG || !window.TSG.StorageAdapter) return;
  if (!window.TSG_DESKTOP_STORE) return; // 浏览器 / file:// 环境自动维持默认 localStorage

  var LEGACY_KEYS = [
    'tsg_fc_save_auto',
    'tsg_fc_save_1',
    'tsg_fc_save_2',
    'tsg_fc_save_3',
    'tsg_fc_settings_v1',
    'tsg_fc_cleared_v1',
    'tsg_audio_prefs',
  ];

  // 第 2 步：首次启动时执行一次性 localStorage -> Steam Cloud 目录无损迁移
  var cloud = window.TSG_DESKTOP_STORE;
  try {
    for (var i = 0; i < LEGACY_KEYS.length; i++) {
      var k = LEGACY_KEYS[i];
      if (cloud.getItem(k) === null && window.localStorage) {
        var oldVal = window.localStorage.getItem(k);
        if (oldVal !== null) cloud.setItem(k, oldVal);
      }
    }
  } catch (_) {}

  // 第 3 步：挂载自定义后端（所有存档 Key 保持原样不变）
  window.TSG.StorageAdapter.setBackend(cloud, 'steam_cloud_fs');
})();
```

### 第 2 步：在打包副本 `app/index.html` 的 `storage_adapter.js` 之后引入

```html
<script src="src/engine/storage_adapter.js"></script>
<script src="../steam_cloud_adapter.js"></script>
<script src="src/engine/steam_bridge.js"></script>
```

（若直接拷贝至 `app/` 根目录，则路径写 `<script src="steam_cloud_adapter.js"></script>`。）

### 第 3 步：在 Steamworks 后台配置 Auto-Cloud

| 字段 | 推荐配置 |
| --- | --- |
| Root | Windows: `WinAppDataRoaming` / macOS: `MacAppSupport` / Linux: `LinuxXdgConfigHome` |
| Subdirectory | `chronicles-of-shuhan-desktop/tsg_cloud_saves` |
| Pattern | `*.json` |
| Recursive | Off |

---

## 4. `TSG.SteamBridge` 20 项成就与 Steam Deck 手柄接入清单

1. **成就桥接**：`preload.js` 已暴露 `window.TSG_STEAM_RUNTIME.activateAchievement(steamId)`；`src/engine/steam_bridge.js` 自动检测并映射全部 20 项成就 `ACH_01`–`ACH_20`：
   - 局内新解锁：经 `TSG.checkAchievements(state)` 自动调用 `TSG.SteamBridge.unlockAchievement(id)`
   - 读档补同步：经 `TSG.Game.loadState()` 自动调用 `TSG.SteamBridge.syncAll(state.unlockedAchievements)`
   - 无 Steam 运行时（浏览器 / `file://`）：`isAvailable() === false`，静默空操作并保留本地存档成就状态。
2. **Steam Deck 手柄模板**：在 Steamworks Partner 后台选择 **Gamepad（标准手柄布局）**，即可直接匹配 `src/engine/gamepad.js`：
   - D-Pad / 左摇杆：大地图/城池/地宫移动 & 菜单/战斗/史册焦点导航（支持长按连发）
   - `A`：确认 / 交互；`B`：取消 / 返回 / 收卷
   - `X`：战斗重复上回合 / 大地图与城池驿站传送；`Y`：战斗战报 / 大地图微缩地图
   - `LB` / `RB`：`[H]` 史官竹简 4 页签切换、城池子菜单栏位切换、战斗重复指令 / 1x–2x 变速
   - `Select`：开关 `[H]` 史官竹简；`Start`：开关系统设置

---

## 5. 离线打包资产核对清单

打包前确认 `app/assets/` 包含以下 **32 个必选离线资产**（主仓库当前均已落盘且 `MANIFEST` 零 404）：

### 5.1 背景图 JPG（7/7）
- [ ] `assets/bg/title_main.jpg`
- [ ] `assets/bg/battle_siege.jpg`
- [ ] `assets/bg/battle_cave.jpg`
- [ ] `assets/bg/battle_plain.jpg`
- [ ] `assets/bg/battle_forest.jpg`
- [ ] `assets/bg/battle_mountain.jpg`
- [ ] `assets/bg/battle_water.jpg`

### 5.2 角色立绘 JPG（19/19，另有 5 张 P1 暂缓）
- [ ] `assets/portraits/liubei.jpg`
- [ ] `assets/portraits/guanyu.jpg`
- [ ] `assets/portraits/zhangfei.jpg`
- [ ] `assets/portraits/zhaoyun.jpg`
- [ ] `assets/portraits/caocao.jpg`
- [ ] `assets/portraits/zhugeliang.jpg`
- [ ] `assets/portraits/pangtong.jpg`
- [ ] `assets/portraits/weiyan.jpg`
- [ ] `assets/portraits/zhangjiao.jpg`
- [ ] `assets/portraits/zhouyu.jpg`
- [ ] `assets/portraits/simayi.jpg`
- [ ] `assets/portraits/simayan.jpg`
- [ ] `assets/portraits/zhangliao.jpg`
- [ ] `assets/portraits/zhugejin.jpg`
- [ ] `assets/portraits/luxun.jpg`
- [ ] `assets/portraits/lumeng.jpg`
- [ ] `assets/portraits/xiahouba.jpg`
- [ ] `assets/portraits/guohuai.jpg`
- [ ] `assets/portraits/dengai.jpg`

### 5.3 核心 6 将 2 帧透明像素战斗精灵表 PNG（6/6，`96×48`）
- [ ] `assets/battle/liubei_2f.png`
- [ ] `assets/battle/guanyu_2f.png`
- [ ] `assets/battle/zhangfei_2f.png`
- [ ] `assets/battle/zhaoyun_2f.png`
- [ ] `assets/battle/caocao_2f.png`
- [ ] `assets/battle/zhugeliang_2f.png`

### 5.4 暂缓项说明（本轮不随包打包，运行零报错）
- **6 首 Lyria BGM MP3（`assets/audio/bgm_*.mp3`）**：维持暂缓；当前随包由 `src/engine/audio.js` Web Audio 13 曲程序化合成器驱动。
- **剩余 5 张 P1 立绘 JPG（`menghuo`, `tianyu`, `lukang`, `wudang`, `qiangdi`）**：维持暂缓；运行时自动静默降级至 `src/data/portraits.js` 内置 `24×24` 像素头像，零 404 请求。
