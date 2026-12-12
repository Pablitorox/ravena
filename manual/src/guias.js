// Guias "Como jogar" escritos a partir da leitura do código da Ravena (github.com/moothz/ravena-ai).
// Texto simples; trechos como !comando viram código automaticamente na página.
// Chave = id da seção do jogo em scripts/build.js.
module.exports = {
  pesca: {
    resumo: 'Pesque peixes para subir no ranking do grupo, junte itens que ajudam (e fuja dos que atrapalham) e tente capturar um dos 20 lendários do mês. Peixes comuns viram Runas no banco.',
    passos: [
      '!pescar gasta 1 isca e traz um peixe, um lixo ou um item.',
      '!pesca-rede [n] gasta várias iscas de uma vez. Com menos de 8 iscas rende 50% de capturas; com 8 ou mais, 75% (+25% se tiver o item Rede de Pesca).',
      'Veja sua ficha, iscas e buffs em !meus-pescados (o mesmo que !pesca-ficha e !pesca-iscas).',
      'Ranking: !pesca-ranking (maior peixe), !pesca-ranking quantidade ou !pesca-ranking pesado (peso total).',
      'Venda no banco com !banco-vender peixe <kg|tudo>. Antes, proteja os que quer guardar com !peixe-bloquear <nome> [peso].',
    ],
    regras: [
      'Iscas: regeneram 1 por hora até o seu limite (começa em 5; o máximo absoluto é 300). Lixo faz perder a isca.',
      'Inventário: começa com 10 peixes (máximo 500). Cheio, o bot descarta um dos peixes comuns mais leves; lendários nunca são descartados.',
      'Cada pesca tem 15% de chance de lixo. Peixes comuns pesam de 1 a 80 kg.',
      'Lendários (Cthulhu, Kraken, Megalodon…): cada um sai no máximo 1 vez por mês no bot inteiro. Nos últimos 5 dias do mês a chance fica cerca de 3× maior.',
      'Espera: 20 s entre pescas. Reação 😴 = ainda em espera; 🍥 = sem iscas.',
      '!pesca-abandonar apaga TODO o inventário, inclusive lendários (pede confirmação em 1 min).',
    ],
    moedas: [
      'Itens bons: Pacote de Iscas, Minhocão, Chapéu, Carretel, Sonar e Balança Adulterada (mais peso), Anzol de Titânio (não perde isca com lixo), Ficha de Cassino (moedinhas do Slots), Carteira Furada (Runas), Rede de Pesca, e itens que aumentam inventário (Bolso, Calça, Mochilão) ou limite de iscas (Pochete, Caixa, Viveiro).',
      'Itens ruins: Olho Gordo e Vela (menos peso), Balde Furado e Tartaruga Gulosa (perde iscas), Gato Ladrão (rouba o peixe), Enchente (perde o mais leve), Fiscalização (espera ×3) e a raríssima Mina Aquática (esvazia o inventário, menos os lendários).',
      'Mais iscas: !banco-comprar isca <qtd> (45 Runas cada, até 200 por dia).',
    ],
    dicas: [
      'Junte 8 ou mais iscas antes de usar a rede.',
      'Não deixe as iscas no limite: a regeneração para quando enche.',
      'Bloqueie peixes valiosos antes de !banco-vender peixe tudo.',
      'Na reta final do mês, pesque mais: é quando os lendários aparecem.',
    ],
  },

  banco: {
    resumo: 'O RavenaBank liga os jogos: as Runas (ᚱ) são a moeda central. Venda peixes, Zinthos e Petalitas por Runas e use Runas para comprar recursos de outros jogos.',
    passos: [
      '!banco mostra saldo e cotas; !economia mostra as cotações do dia.',
      'Vender: !banco-vender peixe <kg|tudo>, !banco-vender zinthos <qtd|tudo> ou !banco-vender jardim <qtd|tudo>.',
      'Comprar: !banco-comprar zinthos <runas>, !banco-comprar jardim <runas>, !banco-comprar moeda <qtd> ou !banco-comprar isca <qtd>.',
      'Histórico em !banco-extrato (6 últimas); painel web pessoal com !banco-adm (link no PV).',
    ],
    regras: [
      'Em zinthos e jardim, o número é quanto você GASTA em Runas, não quanto recebe: !banco-comprar zinthos 100 gasta 100 Runas.',
      'Cotação base: 1.000 ᚱ = 800 kg de peixe = 3.500 Zinthos = 8.000 Petalitas, ajustada todo dia pela inflação de cada jogo (variação máxima de ±10% por dia).',
      'Toda troca paga taxa de 3% a 10%, que cresce conforme você usa sua cota do dia. Na loja (moedinhas e iscas) não há taxa.',
      'Limite de venda: 300.000 ᚱ por dia (somando tudo) e cerca de 500.000 ᚱ por semana. O dia vira às 04:00; a semana, na segunda às 04:00.',
      'Peixes lendários e bloqueados nunca são vendidos.',
    ],
    dicas: [
      'Venda em lotes menores e no começo do dia: a taxa é menor.',
      'Consulte !economia antes de trocar.',
    ],
  },

  bicho: {
    resumo: 'Aposte Runas no sorteio diário: saem 5 milhares (1º ao 5º prêmio); a dezena final de cada uma define o bicho (25 bichos de 4 dezenas). O prêmio cai direto no banco.',
    passos: [
      'Aposte no bicho: !bicho leão 1000 ou !bicho grupo 16 1000.',
      'Outras modalidades: !bicho dezena 42 1000, !bicho centena 342 1000, !bicho milhar 1342 1000.',
      'Acrescente cercado para valer do 1º ao 5º prêmio (sem nada, vale só a cabeça, o 1º prêmio).',
      'Acompanhe com !bicho-apostas (seus bilhetes) e !bicho-resultado.',
    ],
    regras: [
      'Sorteio às 19:00 (Brasília). Apostas fecham às 18:45; depois disso valem para o dia seguinte.',
      'Aposta de 1.000 a 500.000 ᚱ, até 10 bilhetes por pessoa por sorteio.',
      'Pagamento na cabeça: grupo 18×, dezena 60×, centena 600×, milhar 4.000×. No cercado, cada prêmio acertado paga 1/5 disso, e os acertos somam.',
      'Cuidado: número sem a modalidade é lido pelos dígitos. !bicho 15 1000 é DEZENA 15; para o grupo 15 escreva !bicho grupo 15 1000.',
      'Retorno médio: grupo 72%, dezena e centena 60%, milhar 40%. Em média, perde-se Runas.',
    ],
  },

  waifuletes: {
    resumo: 'Sorteie personagens de anime, mangá e games (mais de 27 mil), case com eles e monte um harém global, que vale em todos os grupos. Junte Chaves, Soulmates e Zinthos 💜 e suba nos rankings.',
    passos: [
      'Role com !mu-roll (ou !mu-r). Use !mu-rollf só para waifus e !mu-rollm só para husbandos: com menos candidatos, cada um fica mais provável.',
      'Se o personagem vier livre, case com !mu-casar (ou reaja 💍) em até 5 minutos. Ganha quem chegar primeiro, mas quem rolou tem reserva exclusiva em raridades altas: Incomum 30 s, Raro 60 s, Épico 90 s, Lendário 120 s.',
      'Rolar de novo um personagem que já é seu dá +1 Chave. Com 10 Chaves ele vira 💖 Soulmate.',
      'Monte a wishlist com !mu-desejar <id>: aumenta a chance de rolar quem você quer.',
      'Pegue !mu-diario todo dia e acompanhe !mu-ranking, !mu-topgrupo e !mu-topchars.',
    ],
    regras: [
      'Rolls: até 9 guardados, recarregando 1 a cada 5 min. Veja seus rolls e esperas em !mu-cd.',
      'Espera para casar é separada por raridade: Comum 30 min, Incomum 45 min, Raro 1 h, Épico 1h30, Lendário 2 h.',
      'Limite diário de casamentos (reinicia às 04:00): Comum 25, Incomum 20, Raro 15, Épico 10.',
      'Chances aproximadas: Comum 68,7%, Incomum 28,4%, Raro 2,4%, Épico 0,5%, Lendário 0,012%. Os valores ao vivo estão em !mu-chances.',
      'Cada desejo da wishlist pesa 1,5× no sorteio (Star Wish 2×). A lista aceita até 1000 personagens.',
      'Hospedagem: às 04:00 é cobrada uma taxa diária por personagem. Sem saldo, os de menor raridade são confiscados.',
    ],
    moedas: [
      'Zinthos 💜 vêm do diário (cresce até 15 dias seguidos; cada dia perdido tira 3 da sequência), de quando alguém rola uma waifu sua, de divórcios e trocas.',
      'Divórcio (!mu-divorciar <id>) devolve Zinthos, mas rende menos se repetido no mesmo dia e raridade: 100%, 80%, 50%, 20%, depois 5%.',
      'Cotas: cada cota vale 25% de um personagem (!mu-investir <id> [1-4]). Quem junta 4 cotas de um personagem livre casa na hora. Na sua própria esposa, 4 cotas rendem +1 Chave.',
      'No RavenaBank: !banco-vender zinthos <qtd> troca por Runas; !banco-comprar zinthos <runas> faz o contrário.',
    ],
    grupos: [
      ['Rolar e casar', ['mu-roll', 'mu-rollf', 'mu-rollm', 'mu-casar', 'mu-chances', 'mu-cooldowns']],
      ['Harém e coleções', ['mu-harem', 'mu-harem-nome', 'mu-harem-privado', 'mu-harem-foto', 'mu-favorito', 'mu-soulmates', 'mu-foto', 'mu-divorciar', 'mu-colecoes', 'mu-col-nova', 'mu-col-add', 'mu-col-rem', 'mu-col-del', 'mu-col-privada', 'mu-col-ordem']],
      ['Wishlist', ['mu-wishlist', 'mu-desejar', 'mu-removerdesejo', 'mu-wishlist-limpar', 'mu-cobiçar']],
      ['Economia e mercado', ['mu-diario', 'mu-saldo', 'mu-investir', 'mu-investimentos', 'mu-cotacao', 'mu-mercado', 'mu-vender', 'mu-classificados', 'mu-ofertas', 'mu-of-aceitar', 'mu-of-negar']],
      ['Perfil, ranking e catálogo', ['mu-perfil', 'mu-ranking', 'mu-topgrupo', 'mu-topchars', 'mu-like', 'mu-personagens', 'mu-char', 'mu-share', 'mu-denunciar']],
      ['Painel web e ajuda', ['mu-adm', 'waifinder', 'mu-mitico', 'waifus', 'mu-roll-marcar']],
    ],
    dicas: [
      'Encha a wishlist: cada item aumenta a chance no roll e os Zinthos ganhos (+0,1% por item).',
      'Não perca o diário: um dia sem coletar custa 3 dias de sequência.',
      'Guarde Zinthos para a hospedagem das 04:00, senão perde personagens.',
      'Espalhe divórcios por dias diferentes: o primeiro de cada raridade paga 100%.',
      'Personagens míticos só são forjados pelo painel web (!mu-adm, link de 30 min no PV).',
      '!mu-favorito destaca até 5 personagens; !mu-cobiçar avisa o dono quando ele rolar.',
    ],
    obs: 'Quase toda a regra roda na API do Waifuletes; os números acima são os da ajuda embutida no código e podem mudar. Confira os atuais com !mu-cd e !mu-chances.',
  },

  fazenda: {
    resumo: 'Cuide de 9 canteiros: plante, colha antes de secar e venda colheitas por Petalitas (Ptl). Algumas plantas dão bônus na Pesca, no Slots e na Waifuletes.',
    passos: [
      '!fazenda mostra sua fazenda, Petalitas, canteiros e buffs. A Sacola do Coveiro diária é resgatada sozinha no primeiro comando !faz- do dia.',
      'Veja a loja com !faz-loja (preço, tempo de crescimento ⏱️, tempo até secar 💀 e limite do dia) e compre com !faz-comprar <nº ou nome> [qtd].',
      'Plante: !faz-plantar <semente> planta 3; !faz-plantar <semente> tudo enche os 9 canteiros; !faz-plantar <semente> c4 planta só no canteiro 4.',
      'Colha com !faz-colheita (tudo que está maduro, e limpa os secos) e venda com !faz-vender tudo.',
      'Troque Petalitas por Runas no banco: !banco-vender jardim <qtd|tudo>.',
    ],
    regras: [
      'Planta não colhida seca e é perdida. A colheita limpa os canteiros secos.',
      'Preços, tempos e limites diários vêm da API do jogo: confira sempre em !faz-loja.',
      'Acrescente hd a !fazenda, !faz-plantar ou !faz-colheita para receber a imagem em 1024×1024 sem compressão.',
      'Carrinho (!faz-carrinho add/rem/limpar): só sementes e elixires, até 999 por item. !faz-comprar carrinho compra o máximo que o saldo e o limite do dia permitem, e o carrinho continua salvo para o dia seguinte.',
      '!faz-decorar <enfeite> [slot 1–4] posiciona decorações; também dá para responder a uma foto da fazenda com o emoji marcado no lugar desejado.',
      '!faz-adm não é comando de administrador: manda no seu PV o link do seu painel web da fazenda.',
    ],
    moedas: [
      'Plantas 01–04 são comuns (Erva-Moura, Cogumelo Tumular, Lírio Cadáver, Lótus Negra).',
      'Bônus por unidade colhida: Rastejante de Névoa (buff de pesca), Alga do Estige (+15% de peso no próximo peixe), Cabaça Espectral (equipamento de pesca), Raiz Devoradora (+5 iscas), Trevo de Obsidiana (+5 moedinhas do Slots), Trevo Dourado (+25 moedinhas), Coração Púrpuro (+2 rolls de Waifu), Rosa de Sangue (+2 tickets de Waifu raro).',
      'Elixires (!faz-usar <elixir> [canteiro]) aceleram o crescimento ou protegem contra secar.',
      'Câmbio no banco: 8.000 Ptl ≈ 1.000 Runas, vezes a cotação do dia.',
    ],
    dicas: [
      'Monte o carrinho uma vez e rode !faz-comprar carrinho todo dia.',
      'Colha com frequência para não perder plantas.',
      'Durante o evento “apodrecer”, plante: o bônus de tempo vale a partir do plantio. Durante “Fortuna”, venda.',
    ],
  },

  slots: {
    resumo: 'Caça-níquel de 3 rolos. Os prêmios caem em vários jogos: moedinhas, iscas, Petalitas, Runas e rolls de Waifu.',
    passos: [
      '!slots gira 1 vez; !slots 50 gira 50 (até 500); !slots tudo gasta todas as moedinhas.',
      'Veja a tabela em !slots-premios, seus últimos 20 prêmios em !slots-historico e o ranking do grupo em !slots-ranking.',
    ],
    regras: [
      'Cada giro custa 1 moedinha. Elas regeneram +1 a cada 2 min, até 5. Moedinhas ganhas acumulam até 3.000.',
      'Chances: 3 iguais 1% (3×💎 0,1%, prêmio ×5), 2 iguais 27% (prêmio parcial pequeno), derrota 72%.',
      'Prêmios de vitória: lixo, 10–80 moedinhas, iscas e buffs de pesca, 300–2.500 Petalitas com Sacolas do Coveiro, ou Runas com rolls extras de Waifu.',
      'Iscas ou buffs acima do limite da pesca viram Runas.',
    ],
    moedas: [
      'Moedinhas vêm da regeneração, de prêmios, dos Trevos da Fazenda e do banco (!banco-comprar moeda <qtd>: 55 Runas cada, até 300 por dia).',
    ],
    dicas: [
      'A regeneração para em 5: gire antes de chegar ao limite para não desperdiçar.',
      'Junte moedinhas e use !slots tudo para resolver numa mensagem só.',
      'Confira !eventos: eventos de vitória, moedas ou iscas aumentam os prêmios.',
    ],
  },

  eventos: {
    resumo: 'Bônus por tempo limitado nos mini-games. !eventos mostra os ativos, o tempo restante e os próximos programados.',
    regras: [
      'Pesca: mais peso ou mais lendários. Waifuletes: mais raros ou mais chance de wishlist.',
      'Slots: mais chance de vitória, mais moedinhas ou mais iscas.',
      'Fazenda: “apodrecer” (plantas demoram mais para secar, vale no plantio) e “Fortuna” (mais Petalitas).',
      'Eventos programados podem distribuir brindes a todos quando começam (Zinthos, rolls, iscas, moedinhas, Petalitas).',
      'Quando há evento, os comandos do jogo mostram a faixa “🆙 Evento ativo!”.',
    ],
  },

  roleta: {
    resumo: 'Puxe o gatilho e sobreviva o máximo de vezes seguidas. Só funciona em grupo.',
    passos: [
      'Mande !roletarussa. Marcar alguém só muda o texto.',
      '“Click” = salvo, seu contador sobe. “BANG” = morreu: o contador zera e você fica fora por um tempo.',
      'Veja os mais sortudos e os que mais morreram em !roleta-ranking.',
    ],
    regras: [
      'Chance de morrer: 1 em 6 a cada puxada.',
      'A mesma pessoa não pode jogar duas vezes seguidas.',
      'Quem morre fica 5 minutos sem jogar (padrão; admins mudam com !roleta-tempo <segundos>, mínimo 10 s).',
      'Com !roleta-silenciar ligado e a Ravena admin, as mensagens de quem está “morto” são apagadas.',
    ],
  },

  anagrama: {
    resumo: 'Desembaralhe a palavra a tempo e avance o maior número de rodadas. O recorde fica salvo por grupo.',
    passos: [
      '!anagrama envia a palavra embaralhada (em figurinha).',
      'Responda com !ana <palpite>. Acertou = 1 ponto e a próxima rodada começa em 2 s.',
      'Travou? !ana-dica revela uma letra com dica de IA; !ana-pular troca a palavra sem mudar de rodada.',
    ],
    regras: [
      'Cada rodada dura 60 s. Se ninguém acertar, o jogo acaba.',
      'A partida inteira tem 3 dicas e 3 pulos; ganha-se +1 dica a cada 3 rodadas.',
      'Cada pessoa só pode palpitar a cada 20 s (espera padrão do comando), então combine com o grupo.',
    ],
  },

  sequencia: {
    resumo: 'Complete a sequência lógica ou a “conta de emojis”. Quanto mais rápido, mais pontos.',
    passos: [
      '!sequencia inicia o desafio.',
      'Responda com !seq <resposta>. A Ravena reage ✅ ou ❌.',
      'O resultado sai quando o tempo acaba; o ranking fica em !sequencia-ranking.',
    ],
    regras: [
      'Tempo: 30 s.',
      'Pontos: de 10 a 100, conforme o tempo que sobrou. Todos que acertam pontuam.',
      'Funciona também no privado.',
    ],
  },

  adedonha: {
    resumo: 'Stop clássico: palavras que começam com a letra sorteada em cada categoria. Uma IA corrige.',
    passos: [
      'No grupo, mande !stop [minutos] [nº de categorias].',
      'Copie o modelo que a Ravena envia, preencha e mande no PRIVADO dela. Pode reenviar para corrigir.',
      'No fim do tempo, a IA julga as respostas e o ranking sai no grupo.',
    ],
    regras: [
      'Duração padrão 1,5 min (de 1 a 15). Categorias: 5 por padrão (de 1 a 10).',
      'Letras K, W, X, Y e Z não são sorteadas.',
      'Cada resposta válida vale 10 pontos. Sem respostas, a rodada é cancelada.',
    ],
  },

  medicao: {
    resumo: 'Brincadeira de “medição” aleatória com ranking cômico do grupo.',
    regras: [
      'Não é diário: cada pessoa mede de novo só depois de 3 dias.',
      'O resultado é sorteado e substitui a medição anterior no ranking.',
      'Ranking (top 10 e sua posição) em !pinto-ranking. Admins zeram com !pinto-reset.',
    ],
  },

  ragnavena: {
    resumo: 'Não é um jogo dentro do WhatsApp: cria sua conta num servidor de Ragnarök que roda no navegador.',
    passos: [
      '!ragnavena cria a conta (usuário = seu número) e um personagem com seu nome.',
      'Usuário, senha e link de login chegam no seu privado. Não compartilhe o link.',
      'Esqueceu a senha? !ragnavena-reset gera outra; !ragnavena-reset full apaga a conta e recria.',
    ],
  },

  mesa: {
    resumo: 'Dados para RPG de mesa e uma tiragem de tarô semanal.',
    regras: [
      '!roll NdM±K, sem espaços: !roll 2d6+3, !roll 4d8-1. Sem argumento rola 1d20.',
      'Atalhos !d4, !d6, !d8, !d10, !d12, !d20 e !d100, com quantidade opcional (!d6 3). Modificador nos atalhos não funciona: use !roll.',
      'Máximo de 20 dados e 1000 faces. Num d20 único, 20 é crítico ✨ e 1 é falha 💀.',
      '!tarot [pergunta] tira 3 cartas (Situação, Desafio, Caminho) com leitura por IA. Uma tiragem a cada 7 dias por pessoa; se a IA falhar, a tentativa não é gasta.',
    ],
  },

  interacao: {
    resumo: 'Relacionamentos virtuais do grupo. Dá para ter vários ao mesmo tempo; só funciona em grupo.',
    passos: [
      '!namorar @pessoa faz o pedido. Ela aceita mandando !namorar @você, ou recusa com !recusar @você.',
      '!casar @pessoa só funciona se vocês já namoram (também precisa de aceite).',
      '!separar @pessoa termina na hora, sem precisar de aceite. !celibar termina todos.',
      '!relacionamento mostra seu histórico; !relacionamentos mostra o grupo, com “Casal Safado” e “Mais Traído”.',
    ],
    regras: [
      '!coisar e !trair só somam contadores; sem marcar ninguém, escolhem alguém aleatório.',
      'Pedidos pendentes não expiram.',
      '!anonimo [grupo] mensagem envia um recado anônimo para um grupo que permita.',
    ],
  },

  grupo: {
    resumo: 'Sorteios, marcação geral, apelidos, AFK e ranking de quem mais fala.',
    passos: [
      'Sorteio: !sorteio [título] abre (um por grupo). Entre com !sorteio-entrar ou reagindo 🎲 na mensagem.',
      'Quem criou (ou um admin) sorteia com !sortear [quantidade]; os vencedores não se repetem e o sorteio encerra.',
      'Sem sorteio aberto, um admin pode usar !sortear [N] [título] para sortear entre todos os membros.',
    ],
    regras: [
      'Sorteios não têm prazo: o “10m” no título não agenda nada.',
      '!sorteio-limpar remove quem já saiu do grupo; !sorteios lista os últimos 15.',
    ],
  },
};
