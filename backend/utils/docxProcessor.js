const mammoth = require('mammoth');
const fs = require('fs');

exports.processDocx = async (filePath) => {
  try {
    // Lê o arquivo DOCX
    const result = await mammoth.extractRawText({ path: filePath });
    const text = result.value;

    // Divide o texto em chunks de ~500 caracteres
    const chunks = [];
    const chunkSize = 500;

    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push({
        content: text.substring(i, i + chunkSize).trim()
      });
    }

    console.log(`[DocxProcessor] Arquivo processado: ${chunks.length} chunks extraídos`);
    return chunks;

  } catch (error) {
    console.error('Erro ao processar DOCX:', error);
    throw error;
  }
};