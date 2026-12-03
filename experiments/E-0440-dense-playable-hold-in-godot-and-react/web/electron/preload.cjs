// E-0440 web mock: sandboxed preload, a small bridge only.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('host', {
  config: ipcRenderer.sendSync('hold:config'),
  move: (x, y) => ipcRenderer.invoke('hold:move', x, y),
  click: (x, y) => ipcRenderer.invoke('hold:click', x, y),
  wheel: (x, y, dy) => ipcRenderer.invoke('hold:wheel', x, y, dy),
  key: (keyCode, modifiers) => ipcRenderer.invoke('hold:key', String(keyCode), modifiers || []),
  capture: (name) => ipcRenderer.invoke('hold:capture', String(name || '')),
  writeResult: (json) => ipcRenderer.invoke('hold:writeResult', String(json)),
  quit: (code) => ipcRenderer.invoke('hold:quit', code | 0),
});
