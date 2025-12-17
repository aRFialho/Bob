const express = require('express');
const router = express.Router();
const { generateResponse } = require('../services/aiService');

router.post('/message', async (req, res) => {
  try {
    const { message } = req.body;
    const startTime = Date.now();

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Mensagem vazia' });
    }

    console.log(`[Chat] Mensagem: "${message}"`);

    // Gerar resposta (MUITO RÁPIDO - apenas base de conhecimento!)
    const response = await generateResponse(message);
    const elapsed = Date.now() - startTime;

    res.json({
      success: true,
      message: response,
      timestamp: new Date().toISOString(),
      responseTime: `${elapsed}ms`
    });

  } catch (error) {
    console.error('Erro ao processar mensagem:', error.message);
    res.status(500).json({
      error: 'Erro ao processar mensagem',
      details: error.message
    });
  }
});

module.exports = router;