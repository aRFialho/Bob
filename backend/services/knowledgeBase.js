const fs = require('fs');
const path = require('path');

const KNOWLEDGE_BASE_PATH = process.env.DB_PATH || './knowledge/base.json';

// Garantir que o diretório existe
const ensureDirectory = () => {
  const dir = path.dirname(KNOWLEDGE_BASE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Ler base de conhecimento
const readKnowledgeBase = () => {
  try {
    ensureDirectory();
    
    if (!fs.existsSync(KNOWLEDGE_BASE_PATH)) {
      return { knowledge_base: [] };
    }

    const data = fs.readFileSync(KNOWLEDGE_BASE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Erro ao ler base de conhecimento:', error.message);
    return { knowledge_base: [] };
  }
};

// Salvar base de conhecimento
const saveKnowledgeBase = (data) => {
  try {
    ensureDirectory();
    fs.writeFileSync(KNOWLEDGE_BASE_PATH, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[KnowledgeBase] Salvo com sucesso. Total de itens: ${data.knowledge_base.length}`);
    return true;
  } catch (error) {
    console.error('Erro ao salvar base de conhecimento:', error.message);
    return false;
  }
};

// Buscar conhecimento relevante
exports.searchKnowledge = (query) => {
  try {
    const kb = readKnowledgeBase();
    
    if (!kb.knowledge_base || kb.knowledge_base.length === 0) {
      console.log('[KnowledgeBase] Base de conhecimento vazia');
      return '';
    }

    const queryLower = query.toLowerCase();
    
    const relevantItems = kb.knowledge_base.filter(item => {
      const content = (item.content || '').toLowerCase();
      const topic = (item.topic || '').toLowerCase();
      const category = (item.category || '').toLowerCase();
      
      return content.includes(queryLower) || 
             topic.includes(queryLower) || 
             category.includes(queryLower);
    });

    if (relevantItems.length === 0) {
      console.log(`[KnowledgeBase] Nenhum conhecimento encontrado para: "${query}"`);
      return '';
    }

    const context = relevantItems
      .map(item => `[${item.category}] ${item.topic}: ${item.content}`)
      .join('\n\n');

    console.log(`[KnowledgeBase] ${relevantItems.length} item(ns) encontrado(s) para: "${query}"`);
    return context;

  } catch (error) {
    console.error('Erro ao buscar conhecimento:', error.message);
    return '';
  }
};

// Adicionar novo conhecimento
exports.addKnowledge = async (data) => {
  try {
    const kb = readKnowledgeBase();
    
    const newItem = {
      id: `kb_${Date.now()}`,
      category: data.category || 'Geral',
      topic: data.topic || 'Sem título',
      content: data.content || '',
      added_by: data.added_by || 'system',
      added_at: new Date().toISOString(),
      version: 1
    };

    kb.knowledge_base.push(newItem);
    
    const saved = saveKnowledgeBase(kb);
    
    if (saved) {
      console.log(`[KnowledgeBase] Novo conhecimento adicionado: ${newItem.topic}`);
      return newItem;
    } else {
      throw new Error('Erro ao salvar base de conhecimento');
    }

  } catch (error) {
    console.error('Erro ao adicionar conhecimento:', error.message);
    throw error;
  }
};

// Listar todos os conhecimentos
exports.getAllKnowledge = async () => {
  try {
    const kb = readKnowledgeBase();
    return kb.knowledge_base || [];
  } catch (error) {
    console.error('Erro ao listar conhecimento:', error.message);
    throw error;
  }
};

// Deletar conhecimento
exports.deleteKnowledge = async (id) => {
  try {
    const kb = readKnowledgeBase();
    
    const index = kb.knowledge_base.findIndex(item => item.id === id);
    
    if (index === -1) {
      return false;
    }

    const deleted = kb.knowledge_base.splice(index, 1);
    saveKnowledgeBase(kb);
    
    console.log(`[KnowledgeBase] Conhecimento deletado: ${deleted[0].topic}`);
    return true;

  } catch (error) {
    console.error('Erro ao deletar conhecimento:', error.message);
    throw error;
  }
};

// Atualizar conhecimento
exports.updateKnowledge = async (id, data) => {
  try {
    const kb = readKnowledgeBase();
    
    const item = kb.knowledge_base.find(item => item.id === id);
    
    if (!item) {
      return null;
    }

    if (data.topic) item.topic = data.topic;
    if (data.content) item.content = data.content;
    if (data.category) item.category = data.category;
    item.version = (item.version || 1) + 1;

    saveKnowledgeBase(kb);
    
    console.log(`[KnowledgeBase] Conhecimento atualizado: ${item.topic}`);
    return item;

  } catch (error) {
    console.error('Erro ao atualizar conhecimento:', error.message);
    throw error;
  }
};