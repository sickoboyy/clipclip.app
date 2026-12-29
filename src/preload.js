const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('clipclip', {
  openVideo: () => ipcRenderer.invoke('open-video'),
  saveExport: options => ipcRenderer.invoke('save-export', options)
});
