// Armazenamento simples em JSON (um arquivo, gravação atômica).
const fs = require('fs');
const path = require('path');

const ARQ = process.env.ARQUIVO_DADOS || path.join(__dirname, '..', 'dados.json');
let db = { usuarios: {} };
try { db = JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch { /* primeiro uso */ }
db.usuarios ||= {};

function salvar() {
  const tmp = ARQ + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, ARQ);
}

/** Dados de um usuário, criando o padrão se não existir. */
function usuario(id) {
  return (db.usuarios[id] ||= {
    timers: {},            // tipo -> { em, canal, texto }
    limites: {},           // tipo -> limite informado pelo jogador
    avisos: { onde: 'dm', canal: null, diario: false, bicho: false, lendarios: false },
    enviados: {},          // chave de aviso diário/mensal -> true
  });
}

const todos = () => Object.entries(db.usuarios);

module.exports = { usuario, todos, salvar };
