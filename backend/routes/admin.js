// backend/routes/admin.js

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Necessário para deletar arquivos temporários

// --- Importações de Controladores, Serviços e Utilitários ---
const adminController = require('../controllers/adminController'); // Para a lógica de login
const knowledgeBaseService = require('../services/knowledgeBase'); // Para interagir com a base de conhecimento
const { processDocx } = require('../utils/docxProcessor'); // Para processar arquivos DOCX
const { authenticateToken } = require('../middleware/authMiddleware'); // Para proteger rotas de administração

const router = express.Router();

// --- Configuração do Multer para Upload de Arquivos ---
// Define o diretório temporário para onde os arquivos serão enviados.
// Certifique-se de que a pasta 'uploads/' exista na raiz do seu projeto backend.
const upload = multer({
  dest: 'uploads/',
  // Filtra os tipos de arquivo permitidos para a rota de upload de DOCX.
  fileFilter: (req, file, cb) => {
    // Verifica se o mimetype é de um arquivo DOCX
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      cb(null, true); // Aceita o arquivo
    } else {
      // Rejeita o arquivo e retorna um erro
      cb(new Error('Apenas arquivos DOCX são permitidos para esta rota.'), false);
    }
  }
});

// --- Rotas de Administração ---

/**
 * @route POST /api/admin/login
 * @description Rota para o login de administradores.
 * @access Public
 * @body {string} password - A senha do administrador.
 */
router.post('/login', adminController.login);

// Todas as rotas definidas abaixo desta linha exigirão um token de autenticação válido.
// O middleware `authenticateToken` verificará o token JWT no cabeçalho 'Authorization'.
router.use(authenticateToken);

/**
 * @route POST /api/admin/upload-knowledge
 * @description Adiciona um novo item de conhecimento à base de dados via corpo da requisição (JSON).
 * @access Private (Admin)
 * @body {string} category - Categoria do conhecimento.
 * @body {string} topic - Tópico ou título do conhecimento.
 * @body {string} content - Conteúdo detalhado do conhecimento.
 */
router.post('/upload-knowledge', async (req, res) => {
  try {
    const { category, topic, content } = req.body;

    // Validação básica dos campos obrigatórios
    if (!category || !topic || !content) {
      return res.status(400).json({ error: 'Campos "category", "topic" e "content" são obrigatórios.' });
    }

    // Adiciona o novo conhecimento usando o serviço da base de conhecimento
    const newKnowledge = await knowledgeBaseService.addKnowledge({
      category,
      topic,
      content,
      added_by: req.user ? req.user.username : 'admin' // Pega o usuário do token, ou 'admin' como fallback
    });

    res.status(201).json({
      success: true,
      message: 'Conhecimento adicionado com sucesso.',
      knowledge: newKnowledge
    });
  } catch (error) {
    console.error('Erro ao adicionar conhecimento via JSON:', error);
    res.status(500).json({
      error: 'Erro interno do servidor ao adicionar conhecimento.',
      details: error.message
    });
  }
});

/**
 * @route POST /api/admin/upload-docx
 * @description Faz o upload de um arquivo DOCX, processa seu conteúdo e o adiciona à base de conhecimento.
 * @access Private (Admin)
 * @file {File} file - O arquivo DOCX a ser enviado.
 */
router.post('/upload-docx', upload.single('file'), async (req, res) => {
  try {
    // Verifica se um arquivo foi realmente enviado
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo DOCX enviado.' });
    }

    console.log(`[Admin] Processando arquivo DOCX: ${req.file.originalname}`);

    // Processa o arquivo DOCX para extrair o texto em "chunks" (partes menores)
    const chunks = await processDocx(req.file.path);

    let addedCount = 0;
    // Adiciona cada chunk extraído à base de conhecimento como um item separado
    for (const chunk of chunks) {
      await knowledgeBaseService.addKnowledge({
        category: 'Documento Importado', // Categoria padrão para documentos importados
        topic: req.file.originalname.replace(/\.docx$/i, ''), // Usa o nome do arquivo como tópico
        content: chunk.content,
        added_by: req.user ? req.user.username : 'admin' // Quem fez o upload
      });
      addedCount++;
    }

    // Deleta o arquivo temporário do diretório 'uploads/' após o processamento
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: `Documento "${req.file.originalname}" processado com sucesso! ${addedCount} tópicos adicionados.`,
      chunks_added: addedCount
    });

  } catch (error) {
    console.error('Erro ao processar upload de DOCX:', error);
    // Tenta deletar o arquivo temporário mesmo em caso de erro para evitar lixo
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      error: 'Erro interno do servidor ao processar DOCX.',
      details: error.message
    });
  }
});

/**
 * @route GET /api/admin/knowledge-list
 * @description Lista todos os itens da base de conhecimento.
 * @access Private (Admin)
 */
router.get('/knowledge-list', async (req, res) => {
  try {
    // Obtém todos os itens da base de conhecimento
    const knowledge = await knowledgeBaseService.getAllKnowledge();
    res.status(200).json({
      success: true,
      knowledge
    });
  } catch (error) {
    console.error('Erro ao listar conhecimentos:', error);
    res.status(500).json({
      error: 'Erro interno do servidor ao listar conhecimentos.',
      details: error.message
    });
  }
});

/**
 * @route DELETE /api/admin/knowledge/:id
 * @description Deleta um item da base de conhecimento pelo seu ID.
 * @access Private (Admin)
 * @param {string} id - O ID único do item de conhecimento a ser deletado.
 */
router.delete('/knowledge/:id', async (req, res) => {
  try {
    const { id } = req.params; // Obtém o ID da URL

    // Tenta deletar o conhecimento
    const deleted = await knowledgeBaseService.deleteKnowledge(id);

    if (deleted) {
      res.status(200).json({
        success: true,
        message: `Conhecimento com ID ${id} deletado com sucesso.`
      });
    } else {
      res.status(404).json({
        success: false,
        message: `Conhecimento com ID ${id} não encontrado.`
      });
    }
  } catch (error) {
    console.error(`Erro ao deletar conhecimento com ID ${req.params.id}:`, error);
    res.status(500).json({
      error: 'Erro interno do servidor ao deletar conhecimento.',
      details: error.message
    });
  }
});

/**
 * @route PUT /api/admin/knowledge/:id
 * @description Atualiza um item da base de conhecimento pelo seu ID.
 * @access Private (Admin)
 * @param {string} id - O ID único do item de conhecimento a ser atualizado.
 * @body {string} [category] - Nova categoria (opcional).
 * @body {string} [topic] - Novo tópico (opcional).
 * @body {string} [content] - Novo conteúdo (opcional).
 */
router.put('/knowledge/:id', async (req, res) => {
  try {
    const { id } = req.params; // Obtém o ID da URL
    const { category, topic, content } = req.body; // Obtém os dados para atualização

    // Validação: pelo menos um campo deve ser fornecido para atualização
    if (!category && !topic && !content) {
      return res.status(400).json({ error: 'Pelo menos um campo (category, topic, content) é obrigatório para atualização.' });
    }

    // Tenta atualizar o conhecimento
    const updatedKnowledge = await knowledgeBaseService.updateKnowledge(id, { category, topic, content });

    if (updatedKnowledge) {
      res.status(200).json({
        success: true,
        message: `Conhecimento com ID ${id} atualizado com sucesso.`,
        knowledge: updatedKnowledge
      });
    } else {
      res.status(404).json({
        success: false,
        message: `Conhecimento com ID ${id} não encontrado.`
      });
    }
  } catch (error) {
    console.error(`Erro ao atualizar conhecimento com ID ${req.params.id}:`, error);
    res.status(500).json({
      error: 'Erro interno do servidor ao atualizar conhecimento.',
      details: error.message
    });
  }
});

module.exports = router;