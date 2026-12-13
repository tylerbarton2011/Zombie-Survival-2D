const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('deadSectorApp', { quit: () => ipcRenderer.send('app-quit') });
