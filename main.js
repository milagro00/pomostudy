// main.js
const { app, BrowserWindow } = require('electron');
const path = require('path');

// Necesario para que recargue dinámicamente en desarrollo
const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "PomoStudy",
    // icon: path.join(__dirname, 'build/icon.png'), // Descomenta esto cuando tengas un ícono
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // Ocultar la barra de menú predeterminada de Windows/Linux
  win.setMenuBarVisibility(false);

  if (isDev) {
    // En desarrollo, carga el servidor de Vite
    win.loadURL('http://localhost:5173');
  } else {
    // En producción, carga los archivos compilados de React
    win.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});