// Jediné, co smí hra chtít po systému: číslo verze, kontrola nové verze a její stažení. Adresy určuje hlavní proces, ne stránka.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('aplikace', {
  verze: () => ipcRenderer.invoke('verze'),
  zjisti: () => ipcRenderer.invoke('zjisti'),
  stahni: f => { const h = (e, p) => f(p); ipcRenderer.on('postup', h); return ipcRenderer.invoke('stahni').finally(() => ipcRenderer.off('postup', h)); },
  instaluj: () => ipcRenderer.invoke('instaluj'),
  slozka: () => ipcRenderer.invoke('slozka'),
});
