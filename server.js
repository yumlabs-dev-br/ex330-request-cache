const express = require('express');
const app = express();
app.use(express.json());
let configCallCount = 0;

// Endpoint de configuração que não muda com frequência
app.get('/config', (req, res) => {
  configCallCount++;
  res.json({
    versao: '1.2.3',
    tema: 'dark',
    idioma: 'pt-BR',
    features: { novaUI: true, beta: false },
    chamadas: configCallCount,
  });
});

app.get('/call-count', (req, res) => res.json({ configCallCount }));

// BUG: sem cache — cada render de componente chama /config
// TODO: implementar cache em memória com TTL de 60 segundos
// Múltiplas chamadas simultâneas devem usar a mesma Promise (deduplication)
// Após TTL expirar, próxima chamada busca do servidor

async function getConfig() {
  // BUG: sem cache — sempre busca do servidor
  const r = await fetch('http://localhost:3000/config');
  return r.json();
}

app.get('/teste-sem-cache', async (req, res) => {
  const [c1, c2, c3] = await Promise.all([getConfig(), getConfig(), getConfig()]);
  res.json({ c1, c2, c3 });
});

app.listen(3000);
