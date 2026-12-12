// Lógica dos comandos e dos avisos, sem depender do Discord (fácil de testar).
const R = require('./regras');
const T = require('./tempo');

const RECURSOS = ['iscas', 'moedinhas', 'rolls'];

/** /iscas, /moedinhas, /rolls: agenda aviso para quando encher. */
function registrarRecurso(u, tipo, tenho, limite, canal, now = Date.now()) {
  const r = R[tipo];
  const lim = limite || u.limites[tipo] || r.limitePadrao;
  if (limite) u.limites[tipo] = limite;
  if (tenho >= lim) {
    delete u.timers[tipo];
    return `${r.emoji} ${r.nome}: ${tenho}/${lim}, já está cheio! Use agora: \`${r.comando}\``;
  }
  const em = T.cheioEm(tenho, lim, r.intervaloMin, now);
  u.timers[tipo] = { em, canal, texto: `${r.emoji} ${r.nome} cheio (${lim}/${lim})! Use agora: \`${r.comando}\`` };
  return `${r.emoji} ${r.nome}: ${tenho}/${lim}. Enche ${T.relativo(em)} (às ${T.hora(em)}). Eu te aviso.`;
}

/** /plantei: aviso de colheita e, se informado, antes de secar. */
function registrarPlantio(u, crescimentoMin, murchaMin, canal, now = Date.now()) {
  const pronto = now + crescimentoMin * T.MIN;
  u.timers.fazenda = { em: pronto, canal, texto: '🌱 Colheita pronta! Use `!faz-colheita`, depois `!faz-vender tudo` e replante com `!faz-plantar <semente> tudo`.' };
  let msg = `🌱 Plantio registrado. Colheita pronta ${T.relativo(pronto)} (às ${T.hora(pronto)}).`;
  delete u.timers['fazenda-seca'];
  if (murchaMin) {
    const seca = pronto + murchaMin * T.MIN;
    const aviso = Math.max(pronto, seca - 15 * T.MIN);
    u.timers['fazenda-seca'] = { em: aviso, canal, texto: `💀 Suas plantas secam ${T.relativo(seca)}! Colha já: \`!faz-colheita\`` };
    msg += ` Seca ${T.relativo(seca)}; aviso 15 min antes.`;
  }
  return msg;
}

const NOMES = { iscas: '🎣 Iscas', moedinhas: '🎰 Moedinhas', rolls: '💍 Rolls', fazenda: '🌱 Colheita', 'fazenda-seca': '💀 Fazenda seca' };

function listarTimers(u, now = Date.now()) {
  const linhas = Object.entries(u.timers).sort((a, b) => a[1].em - b[1].em)
    .map(([k, t]) => `${NOMES[k] || k}: ${t.em <= now ? 'agora' : T.relativo(t.em) + ' (às ' + T.hora(t.em) + ')'}`);
  const a = u.avisos;
  const auto = [a.diario && 'diário às 04h', a.bicho && 'Bicho 18:30', a.lendarios && 'janela de lendários'].filter(Boolean);
  return (linhas.length ? linhas.join('\n') : 'Nenhum cronômetro ativo. Use `/iscas`, `/moedinhas`, `/rolls` ou `/plantei`.') +
    `\n\n🔔 Avisos automáticos: ${auto.length ? auto.join(', ') : 'desligados (use `/avisos`)'} · entrega: ${a.onde === 'dm' ? 'mensagem direta' : 'neste canal'}`;
}

function cancelar(u, tipo) {
  if (tipo === 'todos') { u.timers = {}; return 'Todos os cronômetros foram cancelados.'; }
  if (tipo === 'fazenda') delete u.timers['fazenda-seca'];
  return delete u.timers[tipo] ? `Cronômetro de ${NOMES[tipo] || tipo} cancelado.` : 'Esse cronômetro não estava ativo.';
}

function configurarAvisos(u, op, canal) {
  for (const k of ['diario', 'bicho', 'lendarios']) if (op[k] !== null && op[k] !== undefined) u.avisos[k] = op[k];
  if (op.onde) u.avisos.onde = op.onde;
  u.avisos.canal = canal;
  return listarTimers(u);
}

const ROTINA = [
  '**Rotina do dia** (começa às 04:00, quando o dia da Ravena vira)',
  '1. `!mu-diario` — Zinthos do dia (não quebre a sequência)',
  '2. `!fazenda` — resgata a Sacola do Coveiro sozinho',
  '3. `!faz-colheita` → `!faz-vender tudo` → `!faz-comprar carrinho` → `!faz-plantar <semente> tudo`',
  '4. `!eventos` — veja se há bônus antes de gastar',
  '5. `!pesca-rede` com 8+ iscas (rende 75% em vez de 50%)',
  '6. `!slots tudo` antes das moedinhas chegarem a 5',
  '7. `!mu-roll` até zerar os rolls',
  '8. `!economia` → se a cotação estiver boa: `!banco-vender peixe tudo` (bloqueie os bons com `!peixe-bloquear` antes)',
  '',
  'Depois de jogar, registre aqui para eu avisar: `/iscas`, `/moedinhas`, `/rolls`, `/plantei`.',
  'Evite: Jogo do Bicho (retorno médio de 40% a 72%) e comprar moedinhas com Runas.',
].join('\n');

/**
 * Avisos que vencem agora. Retorna [{ id, canal, onde, texto }] e já atualiza os dados.
 * Os avisos diários/mensais usam `enviados` para não repetir.
 */
function avisosVencidos(usuarios, now = Date.now()) {
  const out = [];
  const dia = T.diaDeJogo(now, R.viradaDoDia);
  for (const [id, u] of usuarios) {
    const onde = u.avisos.onde;
    for (const [k, t] of Object.entries(u.timers)) {
      if (t.em <= now) { out.push({ id, canal: t.canal, onde, texto: t.texto }); delete u.timers[k]; }
    }
    const marcar = chave => (u.enviados[chave] ? false : (u.enviados[chave] = true));
    const canal = u.avisos.canal;
    if (u.avisos.diario && now >= T.horarioDeHoje(R.viradaDoDia.h, R.viradaDoDia.m, now) && marcar('diario:' + dia)) {
      out.push({ id, canal, onde, texto: '🌅 O dia virou na Ravena! Pegue `!mu-diario`, abra `!fazenda` (Sacola do Coveiro) e confira `!economia`. Rotina completa: `/rotina`.' });
    }
    if (u.avisos.bicho) {
      const fecha = T.horarioDeHoje(R.bichoFecha.h, R.bichoFecha.m, now);
      if (now >= fecha - R.avisoBichoAntes * T.MIN && now < fecha && marcar('bicho:' + dia)) {
        out.push({ id, canal, onde, texto: `🐾 Apostas do Jogo do Bicho fecham ${T.relativo(fecha)} (sorteio às 19:00). Lembre: grupo na cabeça tem o melhor retorno, e mesmo assim é negativo.` });
      }
    }
    if (u.avisos.lendarios && T.janelaLendaria(now, R.diasJanelaLendaria) && marcar('lendarios:' + dia.slice(0, 7))) {
      out.push({ id, canal, onde, texto: '🐉 Começou a janela dos lendários: nos últimos 5 dias do mês a chance fica cerca de 3x maior. Gaste suas iscas!' });
    }
    // limpa marcas antigas (mantém só o mês atual)
    for (const k of Object.keys(u.enviados)) if (!k.includes(dia.slice(0, 7))) delete u.enviados[k];
  }
  return out;
}

module.exports = { RECURSOS, registrarRecurso, registrarPlantio, listarTimers, cancelar, configurarAvisos, avisosVencidos, ROTINA };
