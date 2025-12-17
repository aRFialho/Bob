const aiService = require('../services/aiService');
const knowledgeBase = require('../services/knowledgeBase');

// Armazenar histórico em memória (em produção, usar banco de dados)
let chatHistory = [];

exports.sendMessage = async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Mensagem vazia' });
    }

    // Adicionar mensagem do usuário ao histórico
    chatHistory.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Obter contexto da base de conhecimento
    const context = await knowledgeBase.searchKnowledge(message);

    // Gerar resposta com IA
    const response = await aiService.generateResponse(message, context);

    // Adicionar resposta do bot ao histórico
    chatHistory.push({
      role: 'assistant',
      content: response,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: response,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Erro ao processar mensagem:', error);
    res.status(500).json({ 
      error: 'Erro ao processar mensagem',
      details: error.message 
    });
  }
};

exports.getChatHistory = (req, res) => {
  try {
    res.json({
      success: true,
      history: chatHistory
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter histórico' });
  }
};

exports.clearHistory = (req, res) => {
  try {
    chatHistory = [];
    res.json({
      success: true,
      message: 'Histórico limpo com sucesso'
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao limpar histórico' });
  }
};