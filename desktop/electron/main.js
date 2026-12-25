'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

const SAVE_DIR = path.join(app.getPath('userData'), 'tsg_cloud_saves');
if (!fs.existsSync(SAVE_DIR)) {
  fs.mkdirSync(SAVE_DIR, { recursive: true });
}

function keyPath(k) {
  return path.join(SAVE_DIR, encodeURIComponent(String(k)) + '.json');
}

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
    width: 1280,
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

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
