const test = require('node:test');
const assert = require('node:assert');
const T = require('../src/tempo');
const A = require('../src/acoes');

// 09/12/2026 10:00 em Brasília = 13:00 UTC
const AGORA = Date.UTC(2026, 11, 9, 13, 0);
const H = 3600e3, MIN = 60e3;
const novo = () => ({ timers: {}, limites: {}, avisos: { onde: 'dm', canal: 'c1', diario: false, bicho: false, lendarios: false }, enviados: {} });

test('próximo 04:00 de Brasília', () => {
  assert.strictEqual(T.proximoHorario(4, 0, AGORA), Date.UTC(2026, 11, 10, 7, 0));
  // às 03:00 BRT (06:00 UTC) o próximo é no mesmo dia
  assert.strictEqual(T.proximoHorario(4, 0, Date.UTC(2026, 11, 9, 6, 0)), Date.UTC(2026, 11, 9, 7, 0));
});

test('dia de jogo vira às 04:00', () => {
  assert.strictEqual(T.diaDeJogo(Date.UTC(2026, 11, 9, 6, 59)), '2026-12-08'); // 03:59 BRT
  assert.strictEqual(T.diaDeJogo(Date.UTC(2026, 11, 9, 7, 0)), '2026-12-09');  // 04:00 BRT
});

test('janela de lendários: últimos 5 dias do mês', () => {
  assert.strictEqual(T.janelaLendaria(Date.UTC(2026, 11, 26, 15)), false); // 26/12
  assert.strictEqual(T.janelaLendaria(Date.UTC(2026, 11, 27, 15)), true);  // 27/12
  assert.strictEqual(T.janelaLendaria(Date.UTC(2027, 1, 24, 15)), true);   // 24/02 (fev com 28)
  assert.strictEqual(T.janelaLendaria(Date.UTC(2027, 1, 23, 15)), false);
});

test('iscas: 2 de 5 enchem em 3 h e o limite fica salvo', () => {
  const u = novo();
  A.registrarRecurso(u, 'iscas', 2, 5, 'c1', AGORA);
  assert.strictEqual(u.timers.iscas.em, AGORA + 3 * H);
  A.registrarRecurso(u, 'iscas', 10, 12, 'c1', AGORA);
  assert.strictEqual(u.timers.iscas.em, AGORA + 2 * H);
  A.registrarRecurso(u, 'iscas', 11, null, 'c1', AGORA); // usa o limite salvo (12)
  assert.strictEqual(u.timers.iscas.em, AGORA + 1 * H);
});

test('moedinhas e rolls', () => {
  const u = novo();
  A.registrarRecurso(u, 'moedinhas', 0, null, 'c1', AGORA);
  assert.strictEqual(u.timers.moedinhas.em, AGORA + 10 * MIN);
  A.registrarRecurso(u, 'rolls', 4, null, 'c1', AGORA);
  assert.strictEqual(u.timers.rolls.em, AGORA + 25 * MIN);
  const msg = A.registrarRecurso(u, 'moedinhas', 5, null, 'c1', AGORA);
  assert.match(msg, /já está cheio/);
  assert.strictEqual(u.timers.moedinhas, undefined);
});

test('plantio com aviso antes de secar', () => {
  const u = novo();
  A.registrarPlantio(u, 120, 60, 'c1', AGORA);
  assert.strictEqual(u.timers.fazenda.em, AGORA + 2 * H);
  assert.strictEqual(u.timers['fazenda-seca'].em, AGORA + 3 * H - 15 * MIN);
});

test('avisos vencidos disparam uma vez', () => {
  const u = novo();
  A.registrarRecurso(u, 'moedinhas', 3, null, 'c1', AGORA);
  assert.strictEqual(A.avisosVencidos([['1', u]], AGORA + 3 * MIN).length, 0);
  const v = A.avisosVencidos([['1', u]], AGORA + 4 * MIN);
  assert.strictEqual(v.length, 1);
  assert.match(v[0].texto, /slots tudo/);
  assert.strictEqual(A.avisosVencidos([['1', u]], AGORA + 5 * MIN).length, 0);
});

test('aviso diário às 04:00 e do Bicho 15 min antes', () => {
  const u = novo();
  A.configurarAvisos(u, { diario: true, bicho: true, lendarios: true }, 'c1');
  const as0359 = Date.UTC(2026, 11, 10, 6, 59), as0400 = Date.UTC(2026, 11, 10, 7, 0);
  assert.strictEqual(A.avisosVencidos([['1', u]], as0359).filter(a => /dia virou/.test(a.texto)).length, 0);
  assert.strictEqual(A.avisosVencidos([['1', u]], as0400).filter(a => /dia virou/.test(a.texto)).length, 1);
  assert.strictEqual(A.avisosVencidos([['1', u]], as0400 + H).filter(a => /dia virou/.test(a.texto)).length, 0);
  const as1830 = Date.UTC(2026, 11, 10, 21, 30), as1846 = Date.UTC(2026, 11, 10, 21, 46);
  assert.strictEqual(A.avisosVencidos([['1', u]], as1830).filter(a => /Bicho/.test(a.texto)).length, 1);
  const u2 = novo(); A.configurarAvisos(u2, { bicho: true }, 'c1');
  assert.strictEqual(A.avisosVencidos([['2', u2]], as1846).length, 0); // já fechou: não avisa
});

test('aviso de lendários uma vez por mês', () => {
  const u = novo();
  A.configurarAvisos(u, { lendarios: true }, 'c1');
  const d27 = Date.UTC(2026, 11, 27, 15), d28 = Date.UTC(2026, 11, 28, 15);
  assert.strictEqual(A.avisosVencidos([['1', u]], d27).length, 1);
  assert.strictEqual(A.avisosVencidos([['1', u]], d28).length, 0);
});

test('comandos do Discord são válidos', () => {
  const cmds = require('../src/comandos');
  assert.deepStrictEqual(cmds.map(c => c.name).sort(), ['avisos', 'cancelar', 'iscas', 'moedinhas', 'plantei', 'rolls', 'rotina', 'timers']);
  for (const c of cmds) assert.ok(c.description.length <= 100, c.name + ' descrição longa');
});
