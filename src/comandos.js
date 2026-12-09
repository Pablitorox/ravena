// Definição dos comandos de barra (/) do Discord.
const { SlashCommandBuilder } = require('discord.js');
const R = require('./regras');

const recurso = (nome, desc, max) => new SlashCommandBuilder()
  .setName(nome).setDescription(desc)
  .addIntegerOption(o => o.setName('tenho').setDescription('Quantas você tem agora').setRequired(true).setMinValue(0).setMaxValue(max))
  .addIntegerOption(o => o.setName('limite').setDescription('Seu limite máximo (fica salvo)').setMinValue(1).setMaxValue(max));

module.exports = [
  recurso('iscas', `Avisa quando suas iscas da pesca enchem (+1 por hora; limite padrão ${R.iscas.limitePadrao})`, 300),
  recurso('moedinhas', 'Avisa quando as moedinhas do Slots enchem (+1 a cada 2 min, até 5)', 5),
  recurso('rolls', `Avisa quando seus rolls da Waifuletes enchem (+1 a cada 5 min; padrão ${R.rolls.limitePadrao})`, 50),
  new SlashCommandBuilder().setName('plantei').setDescription('Avisa quando a colheita da fazenda fica pronta (tempos em !faz-loja)')
    .addIntegerOption(o => o.setName('crescimento').setDescription('Minutos até ficar pronta (⏱️ na !faz-loja)').setRequired(true).setMinValue(1).setMaxValue(10080))
    .addIntegerOption(o => o.setName('murcha').setDescription('Minutos até secar depois de pronta (💀 na !faz-loja)').setMinValue(1).setMaxValue(10080)),
  new SlashCommandBuilder().setName('timers').setDescription('Mostra seus cronômetros e avisos ativos'),
  new SlashCommandBuilder().setName('cancelar').setDescription('Cancela um cronômetro')
    .addStringOption(o => o.setName('tipo').setDescription('Qual').setRequired(true).addChoices(
      { name: 'Iscas', value: 'iscas' }, { name: 'Moedinhas', value: 'moedinhas' }, { name: 'Rolls', value: 'rolls' },
      { name: 'Fazenda', value: 'fazenda' }, { name: 'Todos', value: 'todos' })),
  new SlashCommandBuilder().setName('avisos').setDescription('Liga/desliga avisos automáticos e escolhe onde recebê-los')
    .addBooleanOption(o => o.setName('diario').setDescription('Aviso às 04:00 quando o dia da Ravena vira'))
    .addBooleanOption(o => o.setName('bicho').setDescription('Aviso 15 min antes de fechar o Jogo do Bicho (18:45)'))
    .addBooleanOption(o => o.setName('lendarios').setDescription('Aviso quando começa a janela de lendários do mês'))
    .addStringOption(o => o.setName('onde').setDescription('Onde receber os avisos').addChoices(
      { name: 'Mensagem direta (DM)', value: 'dm' }, { name: 'Neste canal, com menção', value: 'canal' })),
  new SlashCommandBuilder().setName('rotina').setDescription('Checklist do dia com os comandos da Ravena na melhor ordem'),
].map(c => c.toJSON());
