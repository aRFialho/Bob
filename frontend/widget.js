// widget.js - Widget flutuante do Bob Agent
(function() {
  const BACKEND_URL = 'http://localhost:3001';
  const ICON_PATH = '/icon.png' // Ícone na raiz do projeto

  // ===== CRIAR ELEMENTOS =====
  
  // Container principal
  const container = document.createElement('div');
  container.id = 'bob-agent-container';
  container.style.cssText = `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  `;

  // Ícone flutuante
  const icon = document.createElement('div');
  icon.id = 'bob-agent-icon';
  icon.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    background-image: url('${ICON_PATH}');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    background-color: #fff;
    border-radius: 50%;
    cursor: pointer;
    z-index: 10000;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;
    user-select: none;
  `;

  // Janela de chat
  const chatWindow = document.createElement('div');
  chatWindow.id = 'bob-agent-chat';
  chatWindow.style.cssText = `
    position: fixed;
    bottom: 90px;
    right: 20px;
    width: 380px;
    height: 500px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 5px 40px rgba(0, 0, 0, 0.16);
    z-index: 9999;
    display: none;
    flex-direction: column;
    overflow: hidden;
  `;

  // Header do chat
  const header = document.createElement('div');
  header.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 12px 12px 0 0;
  `;
  header.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
      <span style="font-weight: 600; font-size: 16px;">Bob Agent</span>
      <span style="font-size: 12px; opacity: 0.8;">Online</span>
    </div>
    <div id="bob-menu-btn" style="cursor: pointer; font-size: 20px; user-select: none;">⋮</div>
  `;

  // Menu dropdown (admin)
  const menu = document.createElement('div');
  menu.id = 'bob-admin-menu';
  menu.style.cssText = `
    position: absolute;
    top: 50px;
    right: 10px;
    background: white;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    display: none;
    z-index: 10001;
    min-width: 200px;
  `;
  menu.innerHTML = `
    <button id="bob-admin-login" style="
      width: 100%;
      padding: 12px 16px;
      border: none;
      background: none;
      text-align: left;
      cursor: pointer;
      text-color: #0000
      font-size: 14px;
      transition: background 0.2s;
    ">⚙️ Configurações</button>
    <button id="bob-admin-panel" style="
      width: 100%;
      padding: 12px 16px;
      border: none;
      background: none;
      text-align: left;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s;
    ">📚 Gerenciar Conhecimento</button>
    <button id="bob-clear-chat" style="
      width: 100%;
      padding: 12px 16px;
      border: none;
      background: none;
      text-align: left;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s;
    ">🗑️ Limpar Chat</button>
  `;

  // Área de mensagens
  const messagesArea = document.createElement('div');
  messagesArea.id = 'bob-messages';
  messagesArea.style.cssText = `
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    background: #f5f5f5;
    display: flex;
    flex-direction: column;
    gap: 12px;
  `;

  // Input de mensagem
  const inputContainer = document.createElement('div');
  inputContainer.style.cssText = `
    display: flex;
    gap: 8px;
    padding: 12px;
    background: white;
    border-top: 1px solid #e0e0e0;
  `;

  const input = document.createElement('input');
  input.id = 'bob-input';
  input.type = 'text';
  input.placeholder = 'Digite sua mensagem...';
  input.style.cssText = `
    flex: 1;
    border: 1px solid #e0e0e0;
    border-radius: 20px;
    padding: 10px 16px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
  `;

  const sendBtn = document.createElement('button');
  sendBtn.innerHTML = '➤';
  sendBtn.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    cursor: pointer;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
  `;

  // ===== MONTAR ESTRUTURA =====
  header.appendChild(menu);
  inputContainer.appendChild(input);
  inputContainer.appendChild(sendBtn);
  chatWindow.appendChild(header);
  chatWindow.appendChild(messagesArea);
  chatWindow.appendChild(inputContainer);
  container.appendChild(icon);
  container.appendChild(chatWindow);
  document.body.appendChild(container);

  // ===== VARIÁVEIS DE ESTADO =====
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let chatHistory = [];

  // ===== FUNÇÕES =====

  function addMessage(text, sender = 'user') {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
      padding: 10px 12px;
      border-radius: 12px;
      max-width: 80%;
      word-wrap: break-word;
      font-size: 14px;
      line-height: 1.4;
      animation: slideIn 0.3s ease;
    `;

    if (sender === 'user') {
      messageDiv.style.cssText += `
        background: #667eea;
        color: white;
        align-self: flex-end;
        margin-left: auto;
      `;
    } else {
      messageDiv.style.cssText += `
        background: white;
        color: #333;
        align-self: flex-start;
        border: 1px solid #e0e0e0;
      `;
    }

    messageDiv.textContent = text;
    messagesArea.appendChild(messageDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'bob-typing';
    typingDiv.style.cssText = `
      padding: 10px 12px;
      border-radius: 12px;
      background: white;
      border: 1px solid #e0e0e0;
      font-size: 14px;
      align-self: flex-start;
    `;
    typingDiv.innerHTML = '<span>Bob está digitando</span> <span style="animation: blink 1.4s infinite;">.</span><span style="animation: blink 1.4s infinite; animation-delay: 0.2s;">.</span><span style="animation: blink 1.4s infinite; animation-delay: 0.4s;">.</span>';
    messagesArea.appendChild(typingDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }

  function removeTypingIndicator() {
    const typing = document.getElementById('bob-typing');
    if (typing) typing.remove();
  }

  async function sendMessage() {
    const message = input.value.trim();
    if (!message) return;

    addMessage(message, 'user');
    input.value = '';
    showTypingIndicator();

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
      });

      const data = await response.json();
      removeTypingIndicator();

      if (data.success) {
        addMessage(data.message, 'bot');
      } else {
        addMessage('Desculpe, ocorreu um erro. Tente novamente.', 'bot');
      }
    } catch (error) {
      removeTypingIndicator();
      addMessage('Erro ao conectar com o servidor.', 'bot');
      console.error('Erro:', error);
    }
  }

  // ===== EVENTOS =====

  // Drag do ícone
  icon.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragOffsetX = e.clientX - icon.getBoundingClientRect().left;
    dragOffsetY = e.clientY - icon.getBoundingClientRect().top;
    icon.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      icon.style.right = 'auto';
      icon.style.bottom = 'auto';
      icon.style.left = (e.clientX - dragOffsetX) + 'px';
      icon.style.top = (e.clientY - dragOffsetY) + 'px';
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    icon.style.cursor = 'pointer';
  });

  // Toggle chat
  icon.addEventListener('click', (e) => {
    if (!isDragging) {
      chatWindow.style.display = chatWindow.style.display === 'none' ? 'flex' : 'none';
    }
  });

  // Menu
  document.getElementById('bob-menu-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
  });

  // Botões do menu
  document.getElementById('bob-admin-login').addEventListener('click', () => {
    window.location.href = '/admin.html';
  });

  document.getElementById('bob-admin-panel').addEventListener('click', () => {
    window.location.href = '/admin.html';
  });

  document.getElementById('bob-clear-chat').addEventListener('click', () => {
    messagesArea.innerHTML = '';
    addMessage('Chat limpo! Como posso ajudar?', 'bot');
  });

  // Input
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  sendBtn.addEventListener('click', sendMessage);

  // Responsividade
  window.addEventListener('resize', () => {
    if (window.innerWidth < 480) {
      chatWindow.style.width = '100vw';
      chatWindow.style.height = '100vh';
      chatWindow.style.bottom = '0';
      chatWindow.style.right = '0';
      chatWindow.style.borderRadius = '0';
    } else {
      chatWindow.style.width = '380px';
      chatWindow.style.height = '500px';
      chatWindow.style.bottom = '90px';
      chatWindow.style.right = '20px';
      chatWindow.style.borderRadius = '12px';
    }
  });

  // Mensagem inicial
  setTimeout(() => {
    addMessage('Olá! Sou o Bob Agent. Como posso ajudar você?', 'bot');
  }, 500);
})();