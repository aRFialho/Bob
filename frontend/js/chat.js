const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const minimizeChatBtn = document.getElementById('minimizeChatBtn');
const closeChatBtn = document.getElementById('closeChatBtn');

// Window controls
minimizeChatBtn.addEventListener('click', () => {
    window.electronAPI.minimizeChat();
});

closeChatBtn.addEventListener('click', () => {
    window.electronAPI.closeChat();
});

// Chat functionality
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
    // O backend está rodando em http://localhost:3001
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