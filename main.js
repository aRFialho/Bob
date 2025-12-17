const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { spawn } = require('child_process');
require('dotenv').config();

let mainWindow;
let serverProcess;

// Iniciar servidor Node.js
function startServer() {
  return new Promise((resolve, reject) => {
    console.log('[Electron] Iniciando servidor Node.js...');
    
    serverProcess = spawn('node', [path.join(__dirname, 'backend/server.js')], {
      stdio: 'inherit',
      shell: true
    });

    serverProcess.on('error', (error) => {
      console.error('[Electron] Erro ao iniciar servidor:', error);
      reject(error);
    });

    // Aguardar servidor iniciar
    setTimeout(() => {
      console.log('[Electron] Servidor iniciado com sucesso');
      resolve();
    }, 2000);
  });
}

// Criar janela principal
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'frontend/assets/icon.png')
  });

  const startUrl = isDev
    ? 'http://localhost:3001'
    : `file://${path.join(__dirname, 'frontend/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Criar menu
function createMenu() {
  const template = [
    {
      label: 'Arquivo',
      submenu: [
        {
          label: 'Sair',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Editar',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'Ajuda',
      submenu: [
        {
          label: 'Sobre',
          click: () => {
            console.log('Bob Agent v1.0.0');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// Inicializar app
app.on('ready', async () => {
  try {
    await startServer();
    createWindow();
    createMenu();
  } catch (error) {
    console.error('[Electron] Erro ao inicializar:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Limpar ao sair
app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

// IPC para comunicação com frontend
ipcMain.handle('get-version', () => {
  return app.getVersion();
});