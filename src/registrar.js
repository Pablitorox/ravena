// Registra os comandos de barra no Discord. Rode uma vez (e de novo se mudar comandos.js).
// Com GUILD_ID o registro vale na hora só naquele servidor; sem, vale em todos (pode levar até 1 h).
const { REST, Routes } = require('discord.js');
const comandos = require('./comandos');

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('Preencha DISCORD_TOKEN e CLIENT_ID no arquivo .env (veja .env.example).');
  process.exit(1);
}

(async () => {
  const rest = new REST().setToken(DISCORD_TOKEN);
  const rota = GUILD_ID ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID) : Routes.applicationCommands(CLIENT_ID);
  const r = await rest.put(rota, { body: comandos });
  console.log(`${r.length} comandos registrados ${GUILD_ID ? 'no servidor ' + GUILD_ID : 'globalmente'}.`);
})().catch(e => { console.error('Falha ao registrar:', e.message); process.exit(1); });
