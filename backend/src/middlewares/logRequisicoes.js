// Escreve uma linha no console para cada requisição respondida. Em produção,
// essas linhas aparecem na aba Logs do Render.
//
// O user-agent mostra quem chamou: o servidor do Next aparece como "node",
// e não como um navegador. O cabeçalho Authorization nunca é registrado,
// para o token não ir parar no log.
function logRequisicoes(req, res, next) {
  // O health check do Render chama /api/health o tempo todo; não polui o log.
  if (req.path === '/api/health') return next();

  const inicio = Date.now();
  res.on('finish', () => {
    const duracao = Date.now() - inicio;
    const agente = req.get('user-agent') || '-';
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${duracao}ms) ua="${agente}"`);
  });
  next();
}

module.exports = logRequisicoes;
