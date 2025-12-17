const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');

// Enviar mensagem ao clicar no botão
sendButton.addEventListener('click', sendMessage);

// Enviar mensagem ao pressionar Enter
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

async function sendMessage() {
  const message = messageInput.value.trim();
  
  if (!message) return;

  // Adicionar mensagem do usuário
  addMessage(message, 'user');
  messageInput.value = '';

  // Mostrar indicador de digitação
  showTypingIndicator();

  try {
    // Enviar para backend
    const response = await fetch('http://localhost:3001/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    // Remover indicador de digitação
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
  
  const p = document.createElement('p');
  p.textContent = text;
  
  messageDiv.appendChild(p);
  chatMessages.appendChild(messageDiv);
  
  // Scroll para o final
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message bot-message';
  messageDiv.id = 'typingIndicator';
  
  const p = document.createElement('p');
  p.innerHTML = '<span class="loading"></span>';
  
  messageDiv.appendChild(p);
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typingIndicator');
  if (indicator) {
    indicator.remove();
  }
}