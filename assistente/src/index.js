// Assistente da Ravena para Discord: cronômetros e lembretes. Não envia comandos à Ravena por você.
const { Client, GatewayIntentBits, Events, MessageFlags } = require('discord.js');
const A = require('./acoes');
const D = require('./dados');

if (!process.env.DISCORD_TOKEN) {
  console.error('Faltou DISCORD_TOKEN no arquivo .env (veja .env.example).');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, c => {
  console.log(`Conectado como ${c.user.tag}`);
  setInterval(verificar, 30e3);
  verificar();
});

client.on(Events.InteractionCreate, async i => {
  if (!i.isChatInputCommand()) return;
  const u = D.usuario(i.user.id);
  const o = i.options;
  let resposta;
  try {
    switch (i.commandName) {
      case 'iscas': case 'moedinhas': case 'rolls':
        resposta = A.registrarRecurso(u, i.commandName, o.getInteger('tenho'), o.getInteger('limite'), i.channelId);
        break;
      case 'plantei':
        resposta = A.registrarPlantio(u, o.getInteger('crescimento'), o.getInteger('murcha'), i.channelId);
        break;
      case 'timers': resposta = A.listarTimers(u); break;
      case 'cancelar': resposta = A.cancelar(u, o.getString('tipo')); break;
      case 'avisos':
        resposta = A.configurarAvisos(u, { diario: o.getBoolean('diario'), bicho: o.getBoolean('bicho'), lendarios: o.getBoolean('lendarios'), onde: o.getString('onde') }, i.channelId);
        break;
      case 'rotina': resposta = A.ROTINA; break;
      default: return;
    }
    D.salvar();
    await i.reply({ content: resposta, flags: MessageFlags.Ephemeral });
  } catch (e) {
    console.error(e);
    if (!i.replied) await i.reply({ content: 'Deu erro aqui, tente de novo.', flags: MessageFlags.Ephemeral }).catch(() => {});
  }
});

async function entregar({ id, canal, onde, texto }) {
  if (onde === 'dm') {
    try { return await (await client.users.fetch(id)).send(texto); } catch { /* DM fechada: tenta o canal */ }
  }
  if (!canal) return;
  try {
    const ch = await client.channels.fetch(canal);
    await ch.send({ content: `<@${id}> ${texto}`, allowedMentions: { users: [id] } });
  } catch (e) { console.warn('Não consegui avisar', id, e.message); }
}

async function verificar() {
  const avisos = A.avisosVencidos(D.todos());
  if (avisos.length) D.salvar();
  for (const a of avisos) await entregar(a);
}

client.login(process.env.DISCORD_TOKEN);
