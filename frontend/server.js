const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5001;

// Servir arquivos estáticos da pasta frontend
app.use(express.static(path.join(__dirname)));

// Rota raiz - serve chat-ui.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'chat-ui.html'));
});

// Rota /admin - serve admin.html
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Rota para qualquer arquivo .html
app.get('/:file.html', (req, res) => {
  res.sendFile(path.join(__dirname, `${req.params.file}.html`));
});

// Tratamento de erro 404
app.use((req, res) => {
  res.status(404).json({ error: 'Página não encontrada' });
});

app.listen(PORT, () => {
  console.log(`🌐 Frontend rodando em http://localhost:${PORT}`);
  console.log(`💬 Chat: http://localhost:${PORT}`);
  console.log(`⚙️  Admin: http://localhost:${PORT}/admin`);
});