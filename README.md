# Assistente da Ravena (Discord)

Bot de Discord que te ajuda a render mais nos jogos da RavenaBot **sem jogar por você**: ele calcula quando seus recursos enchem, te avisa na hora certa e lembra da rotina diária. Você continua mandando os comandos para a Ravena normalmente.

> Por que não joga sozinho? A Ravena ignora mensagens de outros bots no Discord, e usar o token da sua própria conta para automatizar (self-bot) é proibido pelo Discord e pode banir sua conta.

## Comandos

| Comando | O que faz |
|---|---|
| `/iscas tenho:3 [limite:8]` | Avisa quando as iscas da pesca enchem (+1 por hora). O limite fica salvo. |
| `/moedinhas tenho:2` | Avisa quando as moedinhas do Slots chegam a 5 (+1 a cada 2 min). |
| `/rolls tenho:4 [limite:9]` | Avisa quando os rolls da Waifuletes enchem (+1 a cada 5 min). |
| `/plantei crescimento:120 [murcha:60]` | Avisa quando a colheita fica pronta e 15 min antes de secar. Tempos em `!faz-loja`. |
| `/timers` | Mostra seus cronômetros e avisos ativos. |
| `/cancelar tipo` | Cancela um cronômetro (ou todos). |
| `/avisos [diario] [bicho] [lendarios] [onde]` | Avisos automáticos: virada do dia às 04:00, Bicho 15 min antes de fechar, janela de lendários do mês. Entrega por DM ou no canal. |
| `/rotina` | Checklist do dia com os comandos da Ravena na melhor ordem. |

As respostas aparecem só para você. Os horários usam o fuso de Brasília; os valores de cada jogo ficam em [`src/regras.js`](src/regras.js).

## Criar o bot no Discord (uma vez)

1. Entre em <https://discord.com/developers/applications> e clique em **New Application**. Dê um nome (ex.: Assistente da Ravena).
2. Em **General Information**, copie o **Application ID** → é o `CLIENT_ID`.
3. Em **Bot**, clique em **Reset Token** e copie → é o `DISCORD_TOKEN`. Não mostre para ninguém.
4. Em **OAuth2 → URL Generator**, marque `bot` e `applications.commands`; em permissões do bot, marque **Send Messages**. Abra o link gerado e adicione o bot ao seu servidor.
5. (Opcional) No Discord, ative o Modo Desenvolvedor, clique com o botão direito no servidor → **Copiar ID** → é o `GUILD_ID` (faz os comandos aparecerem na hora).

## Rodar

Precisa do Node.js 22 ou mais novo.

```
npm install
copy .env.example .env      (no Linux/macOS: cp .env.example .env)
```

Preencha o `.env` e então:

```
npm run registrar   # registra os comandos / (uma vez, ou quando mudar comandos)
npm start           # deixa o bot ligado
```

O bot só avisa enquanto estiver ligado. Para ficar 24 h no ar, rode num computador que fique ligado, num Raspberry Pi ou num serviço de hospedagem de Node.js. Os dados ficam em `dados.json` na pasta do bot.

## Testes

```
npm test
```
