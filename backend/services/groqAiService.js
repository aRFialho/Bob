const Groq = require('groq-sdk');
const fs = require('fs');

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const KNOWLEDGE_BASE_PATH = process.env.DB_PATH || './knowledge/base.json';

if (!GROQ_API_KEY) {
  console.error('❌ [GroqAI] GROQ_API_KEY não está configurada!');
  process.exit(1);
}

const groq = new Groq({
  apiKey: GROQ_API_KEY
});

console.log('✅ [GroqAI] Cliente Groq inicializado');

const responseCache = new Map();
const MAX_CACHE_SIZE = 100;
let knowledgeIndex = [];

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
        fullTopic: item.topic,
        fullCategory: item.category
      }));

      console.log(`✅ [GroqAI] Base de conhecimento carregada: ${knowledgeIndex.length} itens`);
      return true;
    }
  } catch (error) {
    console.error('[GroqAI] Erro ao carregar base de conhecimento:', error.message);
  }
  return false;
}

function searchKnowledge(query) {
  const queryLower = query.toLowerCase();
  const words = queryLower.split(/\s+/).filter(w => w.length > 2);

  if (words.length === 0) return null;

  const matches = knowledgeIndex.filter(item => {
    const matchCount = words.filter(word => 
      item.topic.includes(word) || 
      item.category.includes(word) || 
      item.content.includes(word)
    ).length;
    return matchCount > 0;
  });

  if (matches.length === 0) return null;

  const best = matches[0];
  return {
    topic: best.fullTopic,
    content: best.fullContent,
    category: best.fullCategory
  };
}

async function generateGroqResponse(userMessage, context) {
  try {
    const systemPrompt = context 
      ? `Você é um assistente útil. Responda baseado APENAS neste conhecimento:\n\n${context}`
      : `Você é um assistente útil e responde em português de forma breve e direta.`;

    console.log(`[GroqAI] Enviando para Groq...`);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      model: GROQ_MODEL,
      max_tokens: 500,
      temperature: 0.3
    });

    const response = completion.choices[0].message.content;
    console.log(`✅ [GroqAI] Resposta recebida`);
    return response;

  } catch (error) {
    console.error('[GroqAI] Erro ao gerar resposta:', error.message);
    return '❌ Erro ao processar sua pergunta. Tente novamente.';
  }
}

async function getResponse(userMessage) {
  const startTime = Date.now();

  if (responseCache.has(userMessage)) {
    const cached = responseCache.get(userMessage);
    console.log(`✅ [GroqAI] Cache hit em ${Date.now() - startTime}ms`);
    return cached;
  }

  const context = searchKnowledge(userMessage);
  
  let response;
  if (context) {
    const contextText = `Tópico: ${context.topic}\nCategoria: ${context.category}\nConteúdo: ${context.content}`;
    response = await generateGroqResponse(userMessage, contextText);
  } else {
    response = await generateGroqResponse(userMessage, null);
  }

  if (responseCache.size >= MAX_CACHE_SIZE) {
    const firstKey = responseCache.keys().next().value;
    responseCache.delete(firstKey);
  }
  responseCache.set(userMessage, response);

  const elapsed = Date.now() - startTime;
  console.log(`⚡ [GroqAI] Resposta em ${elapsed}ms`);

  return response;
}

function reloadKnowledgeBase() {
  loadKnowledgeBase();
  responseCache.clear();
}

async function testConnection() {
  try {
    console.log('[GroqAI] Testando conexão com Groq...');
    
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: 'Olá'
        }
      ],
      model: GROQ_MODEL,
      max_tokens: 10
    });

    console.log('✅ [GroqAI] Conexão com Groq OK!');
    return true;

  } catch (error) {
    console.error('❌ [GroqAI] Erro ao conectar com Groq:', error.message);
    return false;
  }
}

loadKnowledgeBase();
testConnection();
setInterval(reloadKnowledgeBase, 30000);

module.exports = {
  getResponse,
  searchKnowledge,
  reloadKnowledgeBase,
  testConnection
};