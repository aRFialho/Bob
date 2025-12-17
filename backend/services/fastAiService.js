const fs = require('fs');
const path = require('path');

const KNOWLEDGE_BASE_PATH = process.env.DB_PATH || './knowledge/base.json';

// Cache em memória
const responseCache = new Map();
const MAX_CACHE_SIZE = 100;
let knowledgeIndex = [];

/**
 * Carregar base de conhecimento na memória
 */
function loadKnowledgeBase() {
  try {
    if (fs.existsSync(KNOWLEDGE_BASE_PATH)) {
      const data = fs.readFileSync(KNOWLEDGE_BASE_PATH, 'utf8');
      const kb = JSON.parse(data);
      
      knowledgeIndex = (kb.knowledge_base || []).map(item => ({
        id: item.id,
        topic: item.topic.toLowerCase(),
        category: item.category.toLowerCase(),
        content: item.content.toLowerCase(),
        fullContent: item.content,
        fullTopic: item.topic
      }));

      console.log(`✅ [FastAI] Base de conhecimento carregada: ${knowledgeIndex.length} itens`);
      return true;
    }
  } catch (error) {
    console.error('[FastAI] Erro ao carregar base de conhecimento:', error.message);
  }
  return false;
}

/**
 * Busca rápida por palavras-chave (sem IA)
 */
function searchKnowledge(query) {
  const queryLower = query.toLowerCase();
  const words = queryLower.split(/\s+/).filter(w => w.length > 2);

  if (words.length === 0) return null;

  // Buscar itens que contenham as palavras
  const matches = knowledgeIndex.filter(item => {
    const matchCount = words.filter(word => 
      item.topic.includes(word) || 
      item.category.includes(word) || 
      item.content.includes(word)
    ).length;
    return matchCount > 0;
  });

  if (matches.length === 0) return null;

  // Retornar o melhor match com o tópico
  const best = matches[0];
  return {
    topic: best.fullTopic,
    content: best.fullContent,
    category: best.category
  };
}

/**
 * Obter resposta (apenas base de conhecimento - MUITO RÁPIDO!)
 */
async function getResponse(userMessage) {
  const startTime = Date.now();

  // 1. Verificar cache
  if (responseCache.has(userMessage)) {
    const cached = responseCache.get(userMessage);
    console.log(`✅ [FastAI] Cache hit em ${Date.now() - startTime}ms`);
    return cached;
  }

  // 2. Buscar na base de conhecimento
  const result = searchKnowledge(userMessage);
  
  let response;
  if (result) {
    // Se encontrou, retornar resposta formatada
    response = `📚 **${result.topic}** (${result.category})\n\n${result.content}`;
  } else {
    // Se não encontrou, retornar mensagem padrão
    response = `Desculpe, não encontrei informações sobre "${userMessage}" na minha base de conhecimento. Tente fazer uma pergunta diferente.`;
  }

  // 3. Armazenar em cache
  if (responseCache.size >= MAX_CACHE_SIZE) {
    const firstKey = responseCache.keys().next().value;
    responseCache.delete(firstKey);
  }
  responseCache.set(userMessage, response);

  const elapsed = Date.now() - startTime;
  console.log(`⚡ [FastAI] Resposta em ${elapsed}ms (sem IA)`);

  return response;
}

/**
 * Recarregar base de conhecimento
 */
function reloadKnowledgeBase() {
  loadKnowledgeBase();
  responseCache.clear();
}

// Carregar base de conhecimento ao iniciar
loadKnowledgeBase();

// Recarregar a cada 30 segundos
setInterval(reloadKnowledgeBase, 30000);

module.exports = {
  getResponse,
  searchKnowledge,
  reloadKnowledgeBase
};