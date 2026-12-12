// Gera dist/index.html juntando:
//  - data/commands.json  catálogo público (https://ravena.moothz.com/api/public-commands, baixado por scripts/fetch.js)
//  - data/code-meta.json metadados lidos do código (scripts/extract-meta.js): só admin, mídia, espera, comandos fora do catálogo
//  - src/guias.js        guias "Como jogar" escritos a partir do código
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/commands.json'), 'utf8'));
const metaPath = path.join(ROOT, 'data/code-meta.json');
const META = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
const GUIAS = require(path.join(ROOT, 'src/guias.js'));

// Correções de descrição onde o catálogo engana (conferidas no código)
const DESC = {
  'faz-adm': 'Envia no seu PV o link do seu painel web da fazenda (não é comando de administrador)',
  'pesca-iscas': 'Mostra a Ficha do Pescador (iscas, buffs e peixes); igual a !meus-pescados',
  'pesca-abandonar': 'Apaga todo o seu inventário de peixes, inclusive lendários (pede confirmação)',
  'pinto': 'Sorteia uma “medição” aleatória; nova medição só depois de 3 dias',
  'ragnavena': 'Cria sua conta no servidor de Ragnarök no navegador; usuário, senha e link chegam no PV',
  'separar': 'Termina o relacionamento na hora, sem precisar de aceite (por menção, número da lista ou telefone)',
  'roleta-tempo': 'Define, em segundos, quanto tempo quem morre fica sem jogar (mínimo 10 s)',
  'roll': 'Rola dados no formato NdM±K, sem espaços (ex.: 2d6+3); sem argumento rola 1d20',
  'tarot': 'Tiragem de 3 cartas com leitura por IA; uma vez a cada 7 dias por pessoa',
};

// Comandos que existem no código mas não aparecem no catálogo público
const EXTRAS = {
  geral: [['ping', ['!ping']]],
  grupo: [['galera', ['!galera', '!galera bora jogar?']]],
  stickers: [['stickerbg', ['!stickerbg (respondendo a uma imagem)']], ['saudio', ['!saudio (respondendo a um vídeo)']], ['figrandom', ['!figrandom']], ['figa-tags', ['!figa-tags']], ['figa-denunciar', ['!figa-denunciar (respondendo à figurinha)']]],
  midia: [['rbg', ['!rbg (respondendo a uma imagem)']]],
  voz: [['tts-narrador', ['!tts-narrador Era uma vez...']]],
  utilidades: [['correios', ['!correios AA123456789BR']], ['correios-lista', ['!correios-lista']], ['correios-del', ['!correios-del AA123456789BR']]],
};

const metaOf = x => META[x.name] || (x.aliases || []).map(a => META[a]).find(Boolean) || {};
const flags = m => {
  const f = [];
  if (m.admin) f.push('a');
  if (m.media) f.push('m');
  if (m.quoted) f.push('q');
  if (m.pv) f.push('p');
  const cd = +m.cooldown || 0;
  if (cd >= 60) f.push('c' + cd);
  return f.join(' ');
};

// comandos (dedupe por nome: a última definição é a mais específica)
const byName = new Map();
for (const c of d.categories) for (const x of c.commands) byName.set(x.name, { ...x, cat: c.name });
const pool = [...byName.values()];
const used = new Set();
const ex = x => [...new Set([...(x.usage || []), ...(x.examples || [])])].slice(0, 4);
const pack = x => [x.name, x.aliases || [], DESC[x.name] || x.description || '', ex(x), x.reaction ? [].concat(x.reaction)[0] : '', flags(metaOf(x))];
function take(pred) {
  const out = [];
  for (const x of pool) if (!used.has(x.name) && pred(x)) { used.add(x.name); out.push(pack(x)); }
  return out;
}
const re = r => x => r.test(x.name);
const names = (...n) => x => n.includes(x.name);
const cat = (...c) => x => c.includes(x.cat);
const known = new Set(pool.flatMap(x => [x.name, ...(x.aliases || [])]));
const extra = id => (EXTRAS[id] || []).filter(([n]) => META[n] && !known.has(n))
  .map(([n, e]) => [n, [], META[n].desc || '', e, META[n].trigger || '', flags(META[n])]);

// Waifuletes: o catálogo lista apelidos no lugar dos nomes; reconstruímos a partir do código, nos grupos do guia
function waifuSection() {
  const alias = {};
  for (const [n, m] of Object.entries(META)) {
    const t = /alias/i.test(m.desc || '') && (m.desc.match(/!([\wçãõ-]+)/) || [])[1];
    if (t && META[t]) (alias[t] = alias[t] || []).push(n);
  }
  const catalog = pool.filter(x => /^mu-/.test(x.name));
  catalog.forEach(x => used.add(x.name));
  const exFor = n => {
    const c = catalog.find(x => x.name === n || (x.aliases || []).includes(n));
    const e = c ? ex(c).filter(u => u === '!' + n || u.startsWith('!' + n + ' ')) : [];
    return e.length ? e : [META[n].usage || '!' + n];
  };
  const rows = [];
  for (const [titulo, cmds] of GUIAS.waifuletes.grupos) {
    rows.push(['#', titulo]);
    for (const n of cmds) {
      const m = META[n];
      if (!m) continue;
      rows.push([n, alias[n] || [], m.desc || '', exFor(n), m.trigger || '', flags(m)]);
    }
  }
  return rows;
}

// ---------- Jogos ----------
const games = [
  ['pesca', 'Pescaria', 'Pesque, junte itens e iscas, cace lendários e venda peixes no banco.', re(/^(pescar|pesca-|meus-pescados|peixe-)/), 'pescar'],
  ['fazenda', 'Jardim das Sombras (Fazenda)', 'Plante, colha, decore e venda colheitas por Petalitas.', re(/^(fazenda|faz-)/), 'fazenda'],
  ['waifuletes', 'Waifuletes (estilo Mudae)', 'Role personagens, case, monte harém, wishlist e invista em cotas. Moeda: Zinthos.', null, 'mu-roll'],
  ['banco', 'RavenaBank', 'Economia central: troque peixes, Zinthos e Petalitas por Runas e vice-versa.', cat('Ravenabank'), 'banco'],
  ['bicho', 'Jogo do Bicho', 'Aposte Runas no sorteio diário das 19h.', re(/^bicho/), 'bicho'],
  ['slots', 'Caça-coisas (Slots)', 'Caça-níquel com prêmios que valem em vários jogos.', re(/^slots/), 'slots'],
  ['roleta', 'Roleta Russa', 'Quem perde fica um tempo sem jogar.', re(/^(roletarussa|roleta-)/), 'roletarussa'],
  ['anagrama', 'Anagrama', 'Desembaralhe a palavra antes dos outros.', re(/^(ana$|ana-|anagrama)/), 'anagrama'],
  ['sequencia', 'Sequência', 'Descubra o próximo item da sequência lógica.', re(/^(sequencia|seq$)/), 'sequencia'],
  ['adedonha', 'Adedonha / Stop', 'Stop clássico com correção por IA.', names('adedonha'), 'stop'],
  ['ragnavena', 'RagNavena', 'Conta num servidor de Ragnarök no navegador.', names('ragnavena'), 'ragnavena'],
  ['medicao', 'Medição', 'Brincadeira de “tamanho” com ranking cômico.', re(/^pinto/), 'pinto'],
  ['mesa', 'Dados e Tarô', 'Rolagens para RPG de mesa e tiragem de cartas.', names('roll', 'd10', 'tarot'), 'roll 2d6+3'],
  ['eventos', 'Eventos', 'Bônus temporários nos mini-games.', names('eventos'), 'eventos'],
  ['consultas', 'Perfis e builds de jogos', 'LoL, Valorant, Wild Rift, Fortnite, Roblox, Steam, PSN e Minecraft.', names('lol', 'lol-build', 'valorant', 'wr', 'wr-build', 'fortnite', 'rbx', 'steam-platinas', 'psn-platinas', 'minecraft', 'mine-servidor'), 'lol-build Yasuo'],
  ['gratis', 'Jogos grátis', 'Brindes da Steam e Epic, com aviso automático no grupo.', re(/^(0800|giveaways|jogos-free)/), '0800'],
].map(([id, t, s, p, hero]) => ({ id, t, s, hero, c: id === 'waifuletes' ? waifuSection() : take(p), g: GUIAS[id] || null }));

// ---------- Funcionalidades ----------
const feats = [
  ['geral', 'Geral e ajuda', 'Menus, ajuda com IA, status, doações e links.', cat('Geral')],
  ['grupo', 'Grupo', 'Apelidos, AFK, marcar todos, ranking de faladores e sorteios.', cat('Grupo')],
  ['interacao', 'Interação', 'Relacionamentos virtuais e mensagens anônimas.', x => x.cat === 'Interacao' || x.name === 'anonimo'],
  ['stickers', 'Stickers', 'Figurinhas de imagem, vídeo e texto, com corte e remoção de fundo.', cat('Stickers')],
  ['ia', 'Inteligência artificial', 'Conversa, imagens geradas, resumo do grupo.', cat('IA')],
  ['midia', 'Mídia e áudio', 'Efeitos em imagens e extração de áudio/vídeo.', cat('Midia', 'Audio')],
  ['voz', 'Voz', 'Texto para fala e transcrição de áudio.', cat('VOZ')],
  ['utilidades', 'Utilidades', 'Clima, lembretes, tradução, OCR, QR Codes, rastreio dos Correios, refeições.', cat('Utilidades')],
  ['downloads', 'Downloads', 'Vídeo, foto e áudio de mais de 30 plataformas. Comandos -audio baixam só o som.', cat('Downloaders')],
  ['busca', 'Busca', 'Web, imagens, GIFs, Wikipedia, NASA, voos e aviação.', cat('Busca')],
  ['cultura', 'Cultura', 'Animes, filmes e séries, games.', cat('Cultura')],
  ['streams', 'Streams', 'Quem está ao vivo na Twitch, Kick, YouTube e TikTok.', cat('Streams')],
  ['listas', 'Listas', 'Listas de compras, tarefas e de membros.', cat('Listas')],
  ['arquivos', 'Arquivos', 'Pastas de arquivos guardados pelo bot.', cat('Arquivos')],
  ['canais', 'Canais', 'Seguir e encaminhar canais do WhatsApp.', cat('Canais')],
  ['zoeira', 'Zoeira', 'Humor, cantadas e biscoito da sorte.', cat('Zoeira')],
].map(([id, t, s, p]) => ({ id, t, s, c: [...take(p), ...extra(id)], g: GUIAS[id] || null }));
const left = take(() => true);
if (left.length) feats.push({ id: 'outros', t: 'Outros', s: '', c: left });

// ---------- Gerenciamento (admins) ----------
const mg = Object.values(d.management).map(x => ({ ...x }));
const mUsed = new Set();
const mTake = p => mg.filter(x => !mUsed.has(x.name) && p(x.name)).map(x => (mUsed.add(x.name), pack(x)));
const PLAT = ['twitch', 'kick', 'youtube', 'tiktok'];
const streamRows = {};
for (const x of mg) {
  const m = x.name.match(/^g-(twitch|kick|youtube|tiktok|yt)-(.+)$/);
  if (!m) continue;
  mUsed.add(x.name);
  if (m[1] === 'yt') continue; // alias
  (streamRows[m[2]] = streamRows[m[2]] || { d: x.description.replace(/ (da|do) (Twitch|Kick|YouTube|TikTok)|(Twitch|Kick|YouTube|TikTok) /g, ' ').replace(/\s+/g, ' '), p: [] }).p.push(m[1]);
}
const mgmt = [
  ['m-cmds', 'Comandos personalizados', r => /^g-(addCmd|delCmd|addPasta|delPasta|cmd-|variaveis|copiarCmds|setCustomSemPrefixo)/.test(r)],
  ['m-saudacao', 'Boas-vindas e despedidas', r => /^g-(setBoasvindas|delBoasvindas|setDespedida|delDespedida|acumularSaudacoes)/.test(r)],
  ['m-moderacao', 'Moderação e filtros', r => /^g-(filtro-|advert|limpar-advert|banirSpammers|monitorar|ignorar|mute|promover|rebaixar|pin$|regras|audit|dossie|customAdmin)/.test(r)],
  ['m-horario', 'Abrir e fechar o grupo', r => /^g-(abrir|fechar|notificar-)/.test(r)],
  ['m-ia', 'IA e interações automáticas', r => /^g-(interagir|setPersonalidade|personalidadeDinamica|autoStt|setAutoTranslate)/.test(r)],
  ['m-config', 'Configurações do bot no grupo', () => true],
].map(([id, t, p]) => ({ id, t, c: mTake(p) }));
const streamTable = Object.entries(streamRows).map(([k, v]) => [k, v.d, PLAT.map(p => v.p.includes(p) ? 1 : 0)]);

const rowsOf = list => list.flatMap(s => s.c).filter(r => r[0] !== '#');
const userCount = rowsOf(games).length + rowsOf(feats).length;
const counts = { total: userCount, mg: mg.length, extras: Object.values(EXTRAS).flat().length };
const DATA = JSON.stringify({ games, feats, mgmt, streamTable, counts }).replace(/</g, '\\u003c');

const tpl = fs.readFileSync(path.join(ROOT, 'src/template.html'), 'utf8');
const stamp = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dist/index.html'), tpl.replace('/*DATA*/null', DATA).replaceAll('{{DATA_ATUALIZACAO}}', stamp));
for (const f of fs.readdirSync(path.join(ROOT, 'public'))) fs.copyFileSync(path.join(ROOT, 'public', f), path.join(ROOT, 'dist', f));
console.log('comandos de usuário:', userCount, '| admin:', mg.length, '| com guia:', [...games, ...feats].filter(s => s.g).map(s => s.id).join(', '));
