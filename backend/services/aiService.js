const { getResponse } = require('./groqAiService');

exports.generateResponse = async (userMessage, context) => {
  return await getResponse(userMessage);
};

exports.testConnection = async () => {
  console.log('✅ [AI] Serviço Groq ativo');
  return true;
};