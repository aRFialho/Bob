require('dotenv').config(); // 1. Carregar dotenv no início

const express = require('express'); // 3. Importar express
const cors = require('cors');       // 3. Importar cors
const path = require('path');       // 3. Importar path

// 2. Verificar GROQ_API_KEY
if (!process.env.GROQ_API_KEY) {
  console.error('❌ ERRO: GROQ_API_KEY não está configurada no .env');
  process.exit(1);
}

const app = express();

// 4. Configurar middlewares
app.use(cors()); // Habilita CORS para todas as origens (ajuste para produção)
app.use(express.json()); // Para parsear corpos de requisição JSON
app.use(express.urlencoded({ extended: true })); // Para parsear corpos de requisição URL-encoded

// 5. Servir arquivos estáticos do frontend
// A pasta 'frontend' está um nível acima do 'backend'
app.use(express.static(path.join(__dirname, '../frontend')));

// 6. Configurar rotas da API
app.use('/api/chat', require('./routes/chat'));
// Exemplo de rota de admin (assumindo que você terá um arquivo routes/admin.js)
app.use('/api/admin', require('./routes/admin')); 

// 7. Rota de health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Bob Agent Backend está funcionando!' });
});

// 9. Servir index.html para rotas não encontradas (SPA)
// Esta rota deve ser a última, para que todas as outras rotas (API e estáticas) sejam tentadas primeiro.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// 8. Tratamento de erros (middleware de erro)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo deu errado no servidor!', details: err.message });
});

// 10. Iniciar servidor na porta 3001
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🤖 Bob Agent Backend rodando em http://localhost:${PORT}`);
});