const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const menuItems = document.querySelectorAll('.menu-item');
const views = document.querySelectorAll('.view');

// Elementos da barra de título personalizada
const minimizeBtn = document.getElementById('minimizeBtn');
const maximizeRestoreBtn = document.getElementById('maximizeRestoreBtn');
const closeBtn = document.getElementById('closeBtn');
const appVersionSpan = document.getElementById('appVersion');

// --- Funções da Barra de Título ---
if (window.electronAPI) {
  minimizeBtn.addEventListener('click', () => {
    window.electronAPI.minimizeWindow();
  });

  maximizeRestoreBtn.addEventListener('click', () => {
    window.electronAPI.maximizeRestoreWindow();
  });

  closeBtn.addEventListener('click', () => {
    window.electronAPI.closeWindow();
  });

  // Obter e exibir a versão do aplicativo
  window.electronAPI.getVersion().then(version => {
    if (appVersionSpan) {
      appVersionSpan.textContent = version;
    }
  });
} else {
  // Se não estiver no Electron (ex: navegador), esconder a barra de título personalizada
  document.querySelector('.custom-titlebar').style.display = 'none';
}


// --- Menu navigation ---
menuItems.forEach(item => {
  item.addEventListener('click', () => {
    const action = item.dataset.action;
    
    // Remove active class from all menu items
    menuItems.forEach(m => m.classList.remove('active'));
    item.classList.add('active');
    
    // Hide all views
    views.forEach(v => v.classList.remove('active'));
    
    // Show selected view
    document.getElementById(`${action}View`).classList.add('active');
    
    if (action === 'knowledge') {
      loadKnowledgeBase();
    }
  });
});

// --- Chat functionality ---
sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

async function sendMessage() {
  const message = messageInput.value.trim();
  
  if (!message) return;

  addMessage(message, 'user');
  messageInput.value = '';

  showTypingIndicator();

  try {
    const response = await fetch('http://localhost:3001/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();
    removeTypingIndicator();

    if (data.success) {
      addMessage(data.message, 'bot');
    } else {
      addMessage('Erro ao processar sua pergunta.', 'bot');
    }

  } catch (error) {
    console.error('Erro:', error);
    removeTypingIndicator();
    addMessage('Erro ao conectar com o servidor.', 'bot');
  }
}

function addMessage(text, sender) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${sender}-message`;
  
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = sender === 'bot' ? '🤖' : '👤';
  
  const content = document.createElement('div');
  content.className = 'message-content';
  
  const p = document.createElement('p');
  p.textContent = text;
  
  content.appendChild(p);
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(content);
  chatMessages.appendChild(messageDiv);
  
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message bot-message';
  messageDiv.id = 'typingIndicator';
  
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = '🤖';
  
  const content = document.createElement('div');
  content.className = 'message-content';
  
  const p = document.createElement('p');
  p.innerHTML = '<span class="loading">●●●</span>';
  
  content.appendChild(p);
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(content);
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typingIndicator');
  if (indicator) {
    indicator.remove();
  }
}

async function loadKnowledgeBase() {
  const knowledgeList = document.getElementById('knowledgeList');
  knowledgeList.innerHTML = '<p class="loading">Carregando...</p>';

  try {
    const response = await fetch('http://localhost:3001/api/admin/knowledge');
    const data = await response.json();

    if (data.success && data.knowledge_base) {
      knowledgeList.innerHTML = '';
      
      data.knowledge_base.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'knowledge-item';
        itemDiv.innerHTML = `
          <h3>${item.topic}</h3>
          <p>${item.content.substring(0, 100)}...</p>
          <span class="category">${item.category}</span>
        `;
        knowledgeList.appendChild(itemDiv);
      });
    }
  } catch (error) {
    console.error('Erro ao carregar base de conhecimento:', error);
    knowledgeList.innerHTML = '<p class="loading">Erro ao carregar</p>';
  }
}