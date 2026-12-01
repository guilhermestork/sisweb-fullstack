const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const logRequisicoes = require('./middlewares/logRequisicoes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(logRequisicoes);

// Em produção, FRONTEND_URL lista as origens que podem chamar a API pelo
// navegador (separadas por vírgula). Sem ela, qualquer origem é aceita, o que
// só faz sentido em desenvolvimento.
const origens = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origem) => origem.trim())
  .filter(Boolean);

app.use(cors(origens.length > 0 ? { origin: origens } : {}));
app.use(express.json());
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
