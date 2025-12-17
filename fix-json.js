const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'knowledge', 'base.json');

const validJson = {
  "knowledge_base": [
    {
      "id": "kb_001",
      "category": "Inicial",
      "topic": "Bem-vindo ao Bob Agent",
      "content": "Olá! Sou o Bob Agent, seu assistente inteligente. Como posso ajudar?",
      "added_by": "system",
      "added_at": "2025-01-15T10:00:00Z",
      "version": 1
    }
  ]
};

// Deletar arquivo se existir
if (fs.existsSync(filePath)) {
  fs.unlinkSync(filePath);
  console.log('❌ Arquivo antigo deletado');
}

// Criar novo arquivo com JSON válido (UTF-8 sem BOM)
fs.writeFileSync(filePath, JSON.stringify(validJson, null, 2), 'utf8');

console.log('✅ Arquivo knowledge/base.json recriado com sucesso!');