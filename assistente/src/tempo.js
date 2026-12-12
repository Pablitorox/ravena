// Cálculos de tempo no fuso de Brasília (UTC-3 fixo).
const OFFSET = -3 * 3600e3;
const MIN = 60e3;

/** Data "de parede" em Brasília, como objeto Date em UTC (use getUTC*). */
const brt = now => new Date(now + OFFSET);

/** Próxima ocorrência (ms) do horário h:m de Brasília, estritamente depois de `now`. */
function proximoHorario(h, m, now = Date.now()) {
  const b = brt(now);
  let alvo = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate(), h, m) - OFFSET;
  if (alvo <= now) alvo += 24 * 3600e3;
  return alvo;
}

/** Horário h:m de Brasília no mesmo dia de calendário de `now` (pode estar no passado). */
function horarioDeHoje(h, m, now = Date.now()) {
  const b = brt(now);
  return Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate(), h, m) - OFFSET;
}

/** Quando um recurso que regenera 1 unidade por `intervaloMin` chega a `limite`. */
function cheioEm(tenho, limite, intervaloMin, now = Date.now()) {
  const falta = Math.max(0, limite - tenho);
  return now + falta * intervaloMin * MIN;
}

/** "Dia de jogo" da Ravena: vira às 04:00 de Brasília. Ex.: "2026-12-09". */
function diaDeJogo(now = Date.now(), virada = { h: 4, m: 0 }) {
  const b = brt(now - (virada.h * 60 + virada.m) * MIN);
  return b.toISOString().slice(0, 10);
}

/** Está nos últimos `dias` dias do mês (Brasília)? */
function janelaLendaria(now = Date.now(), dias = 5) {
  const b = brt(now);
  const ultimo = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth() + 1, 0)).getUTCDate();
  return b.getUTCDate() > ultimo - dias;
}

/** Timestamps nativos do Discord (mostram no fuso de quem lê). */
const relativo = ms => `<t:${Math.floor(ms / 1000)}:R>`;
const hora = ms => `<t:${Math.floor(ms / 1000)}:t>`;

module.exports = { MIN, proximoHorario, horarioDeHoje, cheioEm, diaDeJogo, janelaLendaria, relativo, hora };
