// index.js (na raiz do projeto)
require('dotenv').config();

// Verificar se API Key está configurada
if (!process.env.GROQ_API_KEY) {
  console.error('❌ ERRO: GROQ_API_KEY não está configurada no .env');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const path = require('path'); // Adicione esta linha
const chatRoutes = require('./backend/routes/chat');
const adminRoutes = require('./backend/routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos do frontend
// Ajuste o caminho para a pasta 'frontend'
app.use(express.static(path.join(__dirname, 'frontend')));

// Rotas
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Rota de Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Bob Agent Backend está rodando!' });
});

// Servir chat.html para qualquer rota não encontrada (para o Electron)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/chat.html'));
});

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({ 
    error: 'Erro interno do servidor',
    message: err.message 
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🤖 Bob Agent Backend rodando em http://localhost:${PORT}`);
  console.log(`📚 Base de conhecimento: ${process.env.DB_PATH}`);
  console.log(`🔑 Modelo IA: ${process.env.GROQ_MODEL}`);
});

module.exports = app;