const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const ffmpeg = require('ffmpeg-static');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    backgroundColor: '#090b10',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

ipcMain.handle('open-video', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Videos', extensions: ['mp4', 'mov', 'mkv', 'webm', 'avi', 'm4v'] }]
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('save-export', async (_event, options = {}) => {
  const result = await dialog.showSaveDialog({
    defaultPath: 'clip.mp4',
    filters: [{ name: 'MP4 Video', extensions: ['mp4'] }]
  });
  if (result.canceled) return null;

  if (!options.source || !result.filePath) return result.filePath;

  const duration = Math.max(0, Number(options.end) - Number(options.start));
  await new Promise((resolve, reject) => {
    const child = spawn(ffmpeg, [
      '-y',
      '-i', options.source,
      '-ss', String(Number(options.start)),
      '-t', String(duration),
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-movflags', '+faststart',
      result.filePath
    ]);
    let error = '';
    child.stderr.on('data', chunk => { error += chunk.toString(); });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(error || `FFmpeg exited with code ${code}`)));
  });

  return result.filePath;
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
