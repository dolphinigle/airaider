// E-0438 web trial: sandboxed preload. The page gets a small, typed bridge only.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const config = ipcRenderer.sendSync('trial:config');

contextBridge.exposeInMainWorld('host', {
  config,
  gpuInfo: () => ipcRenderer.invoke('trial:gpu'),
  setFullscreen: (on) => ipcRenderer.invoke('trial:fullscreen', on),
  windowState: () => ipcRenderer.invoke('trial:windowState'),
  click: (x, y) => ipcRenderer.invoke('trial:click', x, y),
  key: (keyCode) => ipcRenderer.invoke('trial:key', String(keyCode)),
  capture: (name) => ipcRenderer.invoke('trial:capture', String(name)),
  writeResult: (json) => ipcRenderer.invoke('trial:writeResult', String(json)),
  quit: (code) => ipcRenderer.invoke('trial:quit', code | 0),
});
