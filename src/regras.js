// Regras dos jogos da Ravena usadas nos cálculos (lidas do código github.com/moothz/ravena-ai).
// Se a Ravena mudar algum valor, ajuste aqui.
module.exports = {
  // Pescaria: +1 isca por hora até o seu limite (FishingGame.js:150-151)
  iscas: { nome: 'Iscas', emoji: '🎣', intervaloMin: 60, limitePadrao: 5, comando: '!pesca-rede' },
  // Caça-coisas: +1 moedinha a cada 2 min até 5 (SlotsGame.js:57-63)
  moedinhas: { nome: 'Moedinhas do Slots', emoji: '🎰', intervaloMin: 2, limitePadrao: 5, comando: '!slots tudo' },
  // Waifuletes: até 9 rolls, +1 a cada 5 min (ajuda do jogo, WaifuCommands.js:8131; confira com !mu-cd)
  rolls: { nome: 'Rolls da Waifuletes', emoji: '💍', intervaloMin: 5, limitePadrao: 9, comando: '!mu-roll' },

  // Horários no fuso de Brasília (UTC-3, sem horário de verão)
  viradaDoDia: { h: 4, m: 0 },        // diário, cotas do banco e hospedagem das waifus
  bichoFecha: { h: 18, m: 45 },       // apostas fecham 18:45, sorteio 19:00 (BichoService.js:283-296)
  avisoBichoAntes: 15,                // minutos antes do fechamento
  diasJanelaLendaria: 5,              // últimos 5 dias do mês: lendários ~3x mais comuns (FishingGame.js:654-690)
};
