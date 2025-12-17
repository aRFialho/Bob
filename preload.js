// preload.js

const { contextBridge, ipcRenderer, shell } = require('electron');

// Expor APIs seguras para o frontend (janela do navegador)
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Comunicação IPC para obter a versão do aplicativo.
   * @returns {Promise<string>} A versão do aplicativo.
   */
  getVersion: () => ipcRenderer.invoke('get-version'),

  /**
   * Comunicação IPC para abrir um link externo no navegador padrão do sistema.
   * @param {string} url O URL a ser aberto.
   */
  openExternal: (url) => shell.openExternal(url),

  /**
   * Comunicação IPC para minimizar a janela do Electron.
   */
  minimizeWindow: () => ipcRenderer.send('minimize-window'),

  /**
   * Comunicação IPC para maximizar/restaurar a janela do Electron.
   */
  maximizeRestoreWindow: () => ipcRenderer.send('maximize-restore-window'),

  /**
   * Comunicação IPC para fechar a janela do Electron.
   */
  closeWindow: () => ipcRenderer.send('close-window'),

  /**
   * Comunicação IPC para enviar uma mensagem para o processo principal.
   * Útil para eventos gerais ou logs.
   * @param {string} channel O canal IPC.
   * @param {any[]} args Argumentos a serem enviados.
   */
  sendMessage: (channel, ...args) => ipcRenderer.send(channel, ...args),

  /**
   * Comunicação IPC para escutar mensagens do processo principal.
   * @param {string} channel O canal IPC.
   * @param {Function} callback A função de callback para lidar com a mensagem.
   */
  onMessage: (channel, callback) => ipcRenderer.on(channel, (event, ...args) => callback(...args)),

  /**
   * Comunicação IPC para remover um listener de mensagem.
   * @param {string} channel O canal IPC.
   * @param {Function} callback A função de callback a ser removida.
   */
  removeMessageListener: (channel, callback) => ipcRenderer.removeListener(channel, callback)
});

// Nota: contextIsolation está ativado por padrão e nodeIntegration está desativado.
// Isso garante que o código do frontend não tenha acesso direto aos módulos Node.js,
// aumentando a segurança da aplicação.