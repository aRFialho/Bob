const jwt = require('jsonwebtoken');

/**
 * Controlador para login de administradores
 * Valida a senha e retorna um JWT token
 */
exports.login = (req, res) => {
  try {
    const { password } = req.body;

    // Validação: senha é obrigatória
    if (!password) {
      return res.status(400).json({ error: 'Senha é obrigatória' });
    }

    // Obtém a senha do admin das variáveis de ambiente
    const adminPassword = process.env.ADMIN_PASSWORD || '172839';

    // Verifica se a senha está correta
    if (password !== adminPassword) {
      console.warn('[Admin] Tentativa de login com senha incorreta');
      return res.status(401).json({ error: 'Senha incorreta' });
    }

    // Gera um JWT token válido por 24 horas
    const jwtSecret = process.env.JWT_SECRET || 'NTc2ZWVlODMtZTgyZS00OTNlLTk0ODQtNjkyYjQ5NmIwNjRlMmZjYzlmZmUtYmNjZi00ZTk4LWE2YmEtZWE1ZmJmZWI1MzAx';
    const token = jwt.sign(
      { username: 'admin', role: 'admin' },
      jwtSecret,
      { expiresIn: '24h' }
    );

    console.log('[Admin] Login realizado com sucesso');
    res.status(200).json({
      success: true,
      message: 'Login realizado com sucesso!',
      token: token,
      expiresIn: '24h'
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({
      error: 'Erro ao fazer login',
      details: error.message
    });
  }
};