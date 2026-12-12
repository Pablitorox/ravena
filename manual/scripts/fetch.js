// Baixa o catálogo público de comandos. Se falhar, mantém o último data/commands.json salvo.
const fs = require('fs');
const path = require('path');
const URL = 'https://ravena.moothz.com/api/public-commands';
const out = path.join(__dirname, '..', 'data', 'commands.json');

(async () => {
  try {
    const r = await fetch(URL, { headers: { 'user-agent': 'ravena-manual-build' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (!Array.isArray(j.categories) || !j.categories.length) throw new Error('resposta sem categorias');
    fs.writeFileSync(out, JSON.stringify(j, null, 1));
    console.log('Catálogo atualizado:', j.categories.reduce((a, c) => a + c.commands.length, 0), 'comandos');
  } catch (e) {
    if (!fs.existsSync(out)) { console.error('Falha ao baixar e sem cópia local:', e.message); process.exit(1); }
    console.warn('Não foi possível atualizar (' + e.message + '); usando a cópia salva em data/commands.json');
  }
})();
