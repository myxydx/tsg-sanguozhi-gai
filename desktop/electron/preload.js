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
