// main.js

const { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { spawn } = require('child_process');
require('dotenv').config();

let mainWindow;
let tray;
let serverProcess;
let isQuitting = false; // Flag para controlar o fechamento do app

// --- Funções de Gerenciamento do Servidor Node.js ---
function startServer() {
  return new Promise((resolve, reject) => {
    console.log('[Electron] Iniciando servidor Node.js...');
    
    // Caminho para o script do servidor Node.js
    const serverPath = path.join(__dirname, 'backend', 'server.js');
    
    // Verifica se o arquivo do servidor existe
    if (!require('fs').existsSync(serverPath)) {
      console.error(`[Electron] Erro: Arquivo do servidor não encontrado em ${serverPath}`);
      return reject(new Error('Server file not found.'));
    }

    serverProcess = spawn('node', [serverPath], {
      stdio: 'inherit', // Redireciona a saída do servidor para o console do Electron
      shell: true // Permite que o Node.js seja encontrado no PATH
    });

    serverProcess.on('error', (error) => {
      console.error('[Electron] Erro ao iniciar servidor:', error);
      reject(error);
    });

    serverProcess.on('exit', (code, signal) => {
      if (!isQuitting) { // Se não estiver saindo intencionalmente
        console.error(`[Electron] Servidor Node.js encerrado inesperadamente com código ${code} e sinal ${signal}`);
        // Opcional: Reiniciar o servidor ou notificar o usuário
      }
    });

    // Aguardar um tempo para o servidor iniciar e começar a escutar
    setTimeout(() => {
      console.log('[Electron] Servidor Node.js iniciado com sucesso (verifique o console para logs do servidor)');
      resolve();
    }, 5000); // Aumentado para 5 segundos para garantir que o servidor esteja pronto
  });
}

function stopServer() {
  if (serverProcess) {
    console.log('[Electron] Encerrando servidor Node.js...');
    serverProcess.kill();
    serverProcess = null;
  }
}

// --- Funções de Gerenciamento da Janela ---
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    show: false, // Não mostrar a janela imediatamente
    frame: false, // Remover a barra de título padrão do sistema
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false, // Desabilitado por segurança
      contextIsolation: true // Ativado por segurança
    },
    icon: path.join(__dirname, 'frontend', 'assets', 'icon.png')
  });

  const startUrl = isDev
    ? 'http://localhost:3001' // Em desenvolvimento, carrega do servidor Node.js
    : `file://${path.join(__dirname, 'frontend', 'index.html')}`; // Em produção, carrega do arquivo local

  mainWindow.loadURL(startUrl);

  // Abrir DevTools apenas em modo de desenvolvimento
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  // Mostrar a janela apenas quando o conteúdo estiver pronto
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Lidar com o fechamento da janela
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault(); // Previne o fechamento real
      mainWindow.hide(); // Apenas esconde a janela
    }
    return false;
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// --- Funções de Gerenciamento da Bandeja do Sistema (Tray Icon) ---
function createTray() {
  const iconPath = path.join(__dirname, 'frontend', 'assets', 'icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  
  tray = new Tray(icon.resize({ width: 16, height: 16 })); // Redimensionar para um tamanho adequado para a bandeja

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Abrir Bob Agent', click: () => mainWindow.show() },
    { label: 'Sair', click: () => {
      isQuitting = true;
      app.quit();
    }}
  ]);

  tray.setToolTip('Bob Agent - Seu assistente IA');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });
}

// --- IPC Handlers (Comunicação entre Frontend e Main Process) ---
ipcMain.handle('get-version', () => {
  return app.getVersion();
});

ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('maximize-restore-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.restore();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.hide(); // Esconde em vez de fechar
});

// --- Eventos do Ciclo de Vida do Aplicativo Electron ---
app.on('ready', async () => {
  try {
    await startServer(); // Inicia o servidor Node.js primeiro
    createWindow();
    createTray();
  } catch (error) {
    console.error('[Electron] Erro fatal ao iniciar o aplicativo:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  // No macOS, é comum que os aplicativos permaneçam ativos na barra de menus
  // mesmo depois que todas as janelas são fechadas.
  // Aqui, queremos que o aplicativo continue rodando na bandeja.
  // if (process.platform !== 'darwin') {
  //   app.quit();
  // }
});

app.on('activate', () => {
  // No macOS, é comum recriar uma janela no aplicativo quando o ícone do dock é clicado e não há outras janelas abertas.
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
  stopServer(); // Garante que o servidor Node.js seja encerrado
});

// --- Configurações de Segurança ---
app.on('web-contents-created', (event, contents) => {
  contents.on('will-navigate', (event, navigationUrl) => {
    // Previne navegação para URLs não seguras
    const parsedUrl = new URL(navigationUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      event.preventDefault();
    }
  });

  contents.setWindowOpenHandler(({ url }) => {
    // Abre links externos no navegador padrão do sistema
    shell.openExternal(url);
    return { action: 'deny' };
  });
});