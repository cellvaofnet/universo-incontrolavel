/* Universo Incontrolável — Manual (pedido de Oliver, 01/01/2027 19h53).
   Botão "📖 Manual" na primeira tela, para todos (convidado e Oliver).
   Reorganizado na v17 (pedido de Oliver 21h02): primeiro todos os
   avisos/explicações gerais, cada um fechado com setinha ▶ — tocar
   abre, tocar de novo fecha — para não ficar toda aquela lista
   aberta. Depois os planetas na ordem da viagem, também cada um
   com setinha, abrindo as explicações dele: claro/simples/direto,
   o planeta, o jogo dele, como jogar e as funcionalidades.
   Planeta ainda não pronto diz "em construção, vem aí", sem
   inventar jogo pronto. */
(function () {
  'use strict';

  var CORPOS = [
    {
      id: 'sol', nome: 'Sol', emoji: '☀️', cor: '#f5a623', pronto: true,
      planeta: [
        'O Sol é uma estrela gigante de gás bem quente, no meio do nosso Sistema Solar.',
        'É a luz e o calor dele que chegam aqui na Terra.',
        'Nunca olhe direto para o Sol de verdade: machuca os olhos.'
      ],
      jogo: 'Plataforma de pular e correr, com canos de plasma, Chave Solar, Caminho Bônus e Asinha. São 5 fases.',
      jogar: [
        'Setas para andar e botão de pular.',
        'Pule nos robozinhos: uma vez deixa tonto, duas vezes eles saem de cena.',
        'Você tem 5 vidas em cada fase.',
        'Para pausar, toque no meio da tela ou no botão ⏸.'
      ],
      coleta: 'fusão — a energia que nasce no coração do Sol'
    },
    {
      id: 'mercurio', nome: 'Mercúrio', emoji: '🎯', cor: '#b8b0a4', pronto: true,
      planeta: [
        'Mercúrio é o planeta mais pertinho do Sol e o menorzinho de todos.',
        'De dia é muito quente e de noite muito frio.',
        'A superfície dele é cheia de crateras, igual à Lua.'
      ],
      jogo: 'Tiro ao alvo sem violência: você vê só a mãozinha e a mira, e acerta os alvos. São 5 fases.',
      jogar: [
        'Toque onde quer mirar e acertar.',
        'Aqui o toque é a mira, então para pausar use o botão ⏸.',
        'Você tem 5 vidas em cada fase.',
        'Acerte os alvos para passar de fase.'
      ],
      coleta: 'ferro'
    },
    {
      id: 'venus', nome: 'Vênus', emoji: '🦕', cor: '#e8a33d', pronto: true,
      planeta: [
        'Vênus é o planeta mais quente de todos, cheio de nuvens grossas.',
        'Ele gira ao contrário dos outros planetas.',
        'Brilha tanto no céu que chamam ele de Estrela d’Alva.'
      ],
      jogo: 'Aventura com dinossauros: a Luna de boné roxo e a Sirius enfrentam coletores que roubam o gás carbônico. São 5 fases, com chefão no fim.',
      jogar: [
        'Só dois botões: A pega, usa e ataca (segurar guarda); B pula e usa o item.',
        'A pistola laser é bem mais forte que a paulada. Não tem faca, é jogo de criança.',
        'Colete o gás carbônico: ele vira oxigênio na barrinha de cima da tela.',
        'Você tem 8 vidas. Para pausar, toque no meio da tela ou no botão ⏸.'
      ],
      coleta: 'gás carbônico'
    },
    {
      id: 'terra', nome: 'Terra', emoji: '🌍', cor: '#3da9fc', pronto: true,
      planeta: [
        'A Terra é a nossa casa: o único planeta que a gente sabe que tem vida.',
        'Quase tudo aqui é coberto de água: mares, rios e nuvens.',
        'Ela gira em volta do Sol em um ano.'
      ],
      jogo: 'Corrida de carros com coleguinhas pilotos. São 5 corridas, cada uma numa pista diferente. Ninguém morre: é só correr!',
      jogar: [
        'Acelere, freie e vire o carro para passar os outros.',
        'Chegue em 1º, 2º ou 3º para avançar.',
        'Fique de olho na gasolina e no pneu: quando precisar, entre no posto.',
        'O carro da Luna é roxo em qualquer modelo. Para pausar, toque no meio da tela ou no botão ⏸.'
      ],
      coleta: 'água'
    },
    {
      id: 'marte', nome: 'Marte', emoji: '🏜️', cor: '#e4572e', pronto: true,
      planeta: [
        'Marte é o planeta vermelho, cheio de poeira e cânions.',
        'Ele tem o vulcão mais alto do Sistema Solar, o Monte Olimpo.',
        'Robôs de verdade já passeiam por lá tirando fotos.'
      ],
      jogo: 'Missão de velocidade: correr bem rápido pelos cânions vermelhos. São 5 fases.',
      jogar: [
        'Corra e pule para não cair nem bater.',
        'Dois toques para baixo fazem a arrancada giratória.',
        'Correndo, toque para baixo para rolar.',
        'Você tem 5 vidas em cada fase. Para pausar, toque no meio da tela ou no botão ⏸.'
      ],
      coleta: 'terra vermelha'
    },
    {
      id: 'jupiter', nome: 'Júpiter', emoji: '🪐', cor: '#d9a05b', pronto: false,
      planeta: [
        'Júpiter é o maior planeta de todos: cabem mais de mil Terras dentro dele.',
        'Ele é feito de gás e tem uma tempestade gigante, a Grande Mancha Vermelha.',
        'Tem muitas luas girando em volta dele.'
      ],
      jogo: 'Em construção, vem aí! A ideia é da Anna Júlia: um mundo de blocos, estilo montar e explorar. Estamos preparando juntos.',
      jogar: ['Quando ficar pronto, a gente explica aqui, botão por botão.'],
      coleta: 'hidrogênio'
    },
    {
      id: 'saturno', nome: 'Saturno', emoji: '💍', cor: '#e3c878', pronto: false,
      planeta: [
        'Saturno é famoso pelos anéis lindos em volta dele.',
        'Os anéis são feitos de pedacinhos de gelo e pedra.',
        'Ele é tão leve que boiaria numa banheira gigante.'
      ],
      jogo: 'Em construção, vem aí! Ainda vamos escolher juntos como vai ser o jogo de Saturno.',
      jogar: ['Quando ficar pronto, a gente explica aqui, botão por botão.'],
      coleta: 'gelo dos anéis'
    },
    {
      id: 'urano', nome: 'Urano', emoji: '🧊', cor: '#7fd4c1', pronto: false,
      planeta: [
        'Urano é um planeta azul-esverdeado e bem gelado.',
        'Ele gira deitado de lado, diferente de todos os outros.',
        'Fica muito longe do Sol, por isso é tão frio.'
      ],
      jogo: 'Em construção, vem aí! Ainda vamos escolher juntos como vai ser o jogo de Urano.',
      jogar: ['Quando ficar pronto, a gente explica aqui, botão por botão.'],
      coleta: 'metano azul gelado'
    },
    {
      id: 'netuno', nome: 'Netuno', emoji: '💨', cor: '#4f7df9', pronto: false,
      planeta: [
        'Netuno é o planeta mais longe do Sol.',
        'Lá sopram os ventos mais fortes do Sistema Solar.',
        'Ele é azul bem escuro e muito gelado.'
      ],
      jogo: 'Em construção, vem aí! Ainda vamos escolher juntos como vai ser o jogo de Netuno.',
      jogar: ['Quando ficar pronto, a gente explica aqui, botão por botão.'],
      coleta: 'vento forte'
    },
    {
      id: 'plutao', nome: 'Plutão', emoji: '❄️', cor: '#c9b8a3', pronto: false,
      planeta: [
        'Plutão é um planeta anão, bem pequenininho e gelado.',
        'Ele tem uma mancha em forma de coração.',
        'Fica tão longe que o Sol de lá parece só uma estrela brilhante.'
      ],
      jogo: 'Em construção, vem aí! Plutão é a última parada da viagem, com premiação guardada para quem chegar até o fim.',
      jogar: ['Quando ficar pronto, a gente explica aqui, botão por botão.'],
      coleta: 'gelo de nitrogênio'
    },
    {
      id: 'brilho', nome: 'Planeta Brilho', emoji: '✨', cor: '#a78bfa', pronto: true,
      planeta: [
        'O Planeta Brilho não existe de verdade: a gente inventou ele para o jogo.',
        'É para lá que a Luna e a Sirius levam tudo que coletam em cada planeta.',
        'Com um pouquinho de cada lugar, elas montam um Sistema Solar novo lá.'
      ],
      jogo: 'O destino final da viagem: voo de nave, 5 fases e um Caminho Bônus.',
      jogar: [
        'Complete as 5 fases de cada planeta para coletar o tesouro dele.',
        'No fim de cada planeta tem um videozinho da Luna colhendo e levando para o Brilho.',
        'Para pausar, toque no meio da tela ou no botão ⏸.'
      ],
      coleta: 'recebe a coleta de todos os planetas'
    }
  ];

  var overlay = null;

  function el(tag, estilo, texto) {
    var e = document.createElement(tag);
    if (estilo) e.style.cssText = estilo;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function fechar() {
    if (overlay) { overlay.remove(); overlay = null; }
    document.body.style.overflow = '';
  }

  function abrir() {
    if (overlay) return;
    overlay = el('div',
      'position:fixed;inset:0;z-index:90;background:#0a0f2e;color:#fff;' +
      'display:flex;flex-direction:column;font-family:inherit');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Manual do jogo Universo Incontrolável');
    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
    mostrarLista();
  }

  function cabecalho(titulo, voltar) {
    var cab = el('div',
      'flex:0 0 auto;display:flex;align-items:center;gap:10px;' +
      'padding:12px 14px;background:#141b4d;box-shadow:0 4px 14px rgba(0,0,0,.4)');
    var btnVoltar = el('button',
      'min-height:48px;padding:8px 20px;border:3px solid rgba(255,255,255,.35);' +
      'border-radius:999px;background:linear-gradient(180deg,#8b5cf6,#6d28d9);' +
      'color:#fff;font-size:17px;font-weight:900;cursor:pointer', '← Voltar');
    btnVoltar.type = 'button';
    btnVoltar.setAttribute('aria-label', 'Voltar');
    btnVoltar.addEventListener('click', voltar);
    var tit = el('div',
      'flex:1;min-width:0;font-size:21px;font-weight:900;line-height:1.2', titulo);
    var btnFechar = el('button',
      'flex:0 0 auto;width:48px;height:48px;border:3px solid rgba(255,255,255,.35);' +
      'border-radius:50%;background:rgba(255,255,255,.12);color:#fff;' +
      'font-size:19px;font-weight:900;cursor:pointer', '✕');
    btnFechar.type = 'button';
    btnFechar.setAttribute('aria-label', 'Fechar o Manual');
    btnFechar.addEventListener('click', fechar);
    cab.appendChild(btnVoltar);
    cab.appendChild(tit);
    cab.appendChild(btnFechar);
    return cab;
  }

  function corpoRolavel() {
    return el('div',
      'flex:1 1 auto;overflow-y:auto;overflow-x:hidden;' +
      '-webkit-overflow-scrolling:touch;overscroll-behavior:contain;' +
      'touch-action:pan-y;padding:16px 14px 28px;box-sizing:border-box');
  }

  // Item fechado com setinha ▶ (pedido de Oliver 21h02): tocar abre,
  // tocar de novo fecha. Nada nasce aberto — a tela fica limpa e a
  // pessoa abre só o que quer ler.
  function acordeao(titulo, fundo, borda, subtitulo, preencher) {
    var caixa = el('div',
      'max-width:720px;margin:0 auto 12px;border-radius:24px;overflow:hidden;' +
      'background:' + fundo + ';border:3px solid ' + borda);
    var cab = el('button',
      'display:flex;align-items:center;gap:10px;width:100%;min-height:60px;' +
      'box-sizing:border-box;padding:14px 16px;border:0;background:transparent;' +
      'color:#fff;text-align:left;cursor:pointer;font-family:inherit');
    cab.type = 'button';
    cab.setAttribute('aria-expanded', 'false');
    cab.setAttribute('aria-label', titulo + '. Toque para abrir ou fechar.');
    var textos = el('span', 'flex:1;min-width:0');
    textos.appendChild(el('span',
      'display:block;font-size:19px;font-weight:900;line-height:1.3', titulo));
    if (subtitulo) {
      textos.appendChild(el('span',
        'display:block;font-size:14px;font-weight:800;color:#ffd94d;line-height:1.3',
        subtitulo));
    }
    var setinha = el('span',
      'flex:0 0 auto;width:40px;height:40px;border-radius:50%;' +
      'background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.4);' +
      'font-size:17px;font-weight:900;line-height:36px;text-align:center', '▶');
    setinha.setAttribute('aria-hidden', 'true');
    cab.appendChild(textos);
    cab.appendChild(setinha);
    var conteudo = el('div', 'display:none;padding:2px 16px 16px');
    conteudo.style.display = 'none'; // fechado: só o nome com a setinha
    preencher(conteudo);
    var aberto = false;
    cab.addEventListener('click', function () {
      aberto = !aberto;
      conteudo.style.display = aberto ? 'block' : 'none';
      setinha.textContent = aberto ? '▼' : '▶';
      cab.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    caixa.appendChild(cab);
    caixa.appendChild(conteudo);
    return caixa;
  }

  function paragrafosEm(caixa, paragrafos) {
    paragrafos.forEach(function (texto) {
      var p = el('p',
        'margin:6px 0;font-size:16.5px;font-weight:700;line-height:1.55');
      p.innerHTML = texto;
      caixa.appendChild(p);
    });
  }

  function aviso(titulo, fundo, borda, paragrafos) {
    return acordeao(titulo, fundo, borda, null, function (conteudo) {
      paragrafosEm(conteudo, paragrafos);
    });
  }

  function rotuloSecao(texto) {
    return el('div',
      'max-width:720px;margin:22px auto 12px;font-size:21px;' +
      'font-weight:900;line-height:1.3', texto);
  }

  function mostrarLista() {
    overlay.innerHTML = '';
    overlay.appendChild(cabecalho('📖 Manual do jogo', fechar));
    var corpo = corpoRolavel();

    // Pedido de Oliver 21h02: todos os avisos primeiro, cada um
    // fechado com setinha; depois os planetas, também com setinha.

    corpo.appendChild(rotuloSecao('📢 Avisos e explicações'));

    corpo.appendChild(aviso(
      '📚 Primeiro estuda, depois abre o jogo!',
      'rgba(56,189,248,.16)', 'rgba(56,189,248,.55)', [
        'Neste jogo, <b>tem que estudar para abrir</b> cada planeta. É assim:',
        '<b>1.</b> Escolha o seu <b>nível</b> (na setinha dos níveis a gente explica).',
        '<b>2.</b> Leia o <b>estudo</b> do planeta — ou toque no botão de ouvir e a Luna lê para você.',
        '<b>3.</b> Responda as <b>5 perguntas</b> daquele planeta, <b>sem ajuda</b>. ' +
        'No nível Ajudante, você pode ouvir a pergunta; a resposta é sua!',
        '<b>4.</b> Passou? <b>Abre o jogo daquele planeta</b>, direto do exercício para a brincadeira. 🎮',
        'Terminou o jogo do planeta? Aí abre o <b>estudo do próximo</b>. ' +
        'Os planetas ficam com <b>cadeadinho 🔒 em sequência</b>: no começo só o Sol está aberto, ' +
        'e um vai abrindo o outro, até Plutão.'
      ]));
    corpo.appendChild(aviso(
      '🎚️ Os níveis: Ajudante, Físico e Astronauta',
      'rgba(167,139,250,.16)', 'rgba(167,139,250,.55)', [
        'O que muda de um nível para o outro é a <b>dificuldade das perguntas</b>:',
        '🟢 <b>Ajudante (fácil)</b> — perguntas fáceis, para começar a viagem.',
        '🟡 <b>Físico (médio)</b> — perguntas médias de verdade: tem que pensar, juntar as pistas do estudo e fazer continhas.',
        '🔴 <b>Astronauta (difícil)</b> — perguntas difíceis de verdade: raciocínio em dois passos, como missão espacial.',
        'Nos <b>Estudos</b>, você <b>escolhe o nível antes dos planetas</b>. No <b>Jogar</b> não tem tela de nível: vai direto para os planetas, porque o nível é só dos exercícios. Se mudar de nível nos Estudos, ' +
        'a viagem <b>volta ao começo</b>, lá no Sol, para fazer tudo no nível novo.'
      ]));
    corpo.appendChild(aviso(
      '🏆 Os prêmios no fim de Plutão',
      'rgba(255,217,77,.16)', 'rgba(255,217,77,.6)', [
        'Quem terminar a viagem inteira, até o fim de <b>Plutão</b>, ganha prêmio ' +
        'de acordo com o nível que jogou:',
        '🟢 <b>Ajudante</b> — um incentivo bem legal para tentar virar Físico.',
        '🥈 <b>Físico</b> — <b>medalha de prata</b> e <b>certificado</b> com a sua foto e o seu nome.',
        '👑 <b>Astronauta</b> — <b>coroação</b>, <b>troféu dourado</b>, certificado com foto, nome e data, ' +
        '<b>moldura dourada</b> e a <b>Luna chamando o seu nome</b> com a voz dela!',
        'Plutão ainda está em construção 🚧, então os prêmios estão guardados para quando ele ficar pronto. ' +
        'A prévia da premiação só aparece no <b>modo Teste do Oliver</b>.'
      ]));
    corpo.appendChild(aviso(
      '📝 Os exercícios: 5 opções',
      'rgba(56,189,248,.16)', 'rgba(56,189,248,.55)', [
        'São <b>5 perguntas</b> por planeta, no nível que você escolheu.',
        'Cada pergunta tem <b>5 opções</b> (A, B, C, D e E) e <b>só uma é a certa</b>.',
        'Responda <b>sem ajuda</b>: no nível Ajudante você pode <b>ouvir a pergunta</b>, ' +
        'mas a resposta é sua!',
        '🟡 No <b>Físico (médio)</b>, as perguntas pedem pensar, juntar as pistas do estudo e fazer continhas.',
        '🔴 No <b>Astronauta (difícil)</b>, é raciocínio em dois passos, como missão espacial.',
        'Passou nas perguntas? <b>Abre o jogo daquele planeta</b>, direto do exercício. 🎮'
      ]));
    corpo.appendChild(aviso(
      '📱 Widgets na tela inicial do celular',
      'rgba(52,211,153,.16)', 'rgba(52,211,153,.55)', [
        'Dá para colocar a Luna na <b>tela inicial</b> do celular, com dois widgets:',
        '📚 <b>Estudar</b> — “<b>Vamos estudar o universo!</b>” A Luna querendo abrir ' +
        'o livro chama você, sempre animada, e a Sirius esperando animada. ' +
        'Ainda não estudou hoje? “<b>Ainda dá tempo!</b>” e “<b>Não deixa para amanhã!</b>” ' +
        'Estudou hoje? <b>Aparecem fogos no céu</b> 🎆 e a Luna fica <b>ainda mais feliz</b> ' +
        'comemorando 💖✨ Tocou, abre direto nos <b>Estudos</b>.',
        '🎮 <b>Jogar</b> — “<b>Vamos brincar!</b>” falando o jogo do seu planeta: ' +
        '“Vamos brincar na Terra: corrida!”, Marte velocidade, Vênus dinossauros, ' +
        'Mercúrio tiro ao alvo, Sol plataforma. A Luna dando a volta no ' +
        '<b>carro roxo</b> dela, admirando e chamando animada. Jogou hoje? ' +
        '<b>Aparecem fogos no céu</b> 🎆 e ela fica <b>ainda mais feliz</b> comemorando ' +
        '💖✨ Tocou, abre o <b>Jogar</b> no seu planeta atual.',
        'Nos dois aparece seu progresso: <b>planeta, nível, dias seguidos</b> 🔥 e estrelas ⭐.',
        'Também tem o widget grande <b>dois em um</b>: metade <b>Estudar</b> e metade ' +
        '<b>Jogar</b> no mesmo widget — toca na metade que você quer.',
        '<b>As cores da borda:</b> 🟢 <b>verde</b> é o normal — a Luna só na imagem, ' +
        'sem frases, porque você mexeu faz pouco tempo (ou já fez hoje, com fogos 🎆). ' +
        '🟡 <b>Amarela</b> depois de <b>8 horas</b> sem estudar ou jogar: aí aparecem as ' +
        'frases convidando — “<b>Vamos estudar o universo!</b>”, “<b>Ainda dá tempo!</b>”, ' +
        '“<b>Não deixa para amanhã!</b>”, “<b>Vamos brincar!</b>”. ' +
        '🔴 <b>Vermelha</b> depois de <b>12 horas</b> sem mexer: a Luna manda ' +
        '<b>várias frases alternando</b>, chamando você — sempre alegre, nunca triste 💜',
        '<b>Como colocar:</b> segura o dedo num espaço vazio da tela inicial, toca em ' +
        '<b>Widgets</b>, procura <b>Universo Incontrolável</b> e <b>arrasta</b> o Estudar ' +
        'e o Jogar para onde quiser. Se não aparecer, atualiza o aplicativo pelo sininho 🔔.'
      ]));
    corpo.appendChild(aviso(
      '⭐ Como funciona o jogo inteiro',
      'rgba(255,255,255,.08)', 'rgba(255,255,255,.35)', [
        '📚 <b>Estudos primeiro:</b> tem que estudar e passar nas 5 perguntas ' +
        'para abrir o jogo de cada planeta.',
        '✈️ <b>Voo de nave:</b> antes das fases, você voa até o planeta, ' +
        'passa pelos anéis e pousa. Quanto mais longe do Sol, mais longa a viagem.',
        '⏸ <b>Pausa:</b> toque no meio da tela para pausar ' +
        '(em Mercúrio o toque é a mira, então use o botão ⏸).',
        '💾 <b>Guardado:</b> seu nome, sua foto e seus pontos ficam ' +
        'guardados neste celular.'
      ]));
    corpo.appendChild(aviso(
      '🌐 Jogar em rede com amigos',
      'rgba(167,139,250,.16)', 'rgba(167,139,250,.55)', [
        'Dá para jogar <b>em rede</b>: até <b>4 pessoas</b>, cada uma no seu celular, ' +
        'de casas separadas.',
        'Uma pessoa toca em <b>Criar minha sala</b> e manda o <b>convite</b>; ' +
        'as outras entram com o <b>código</b> da sala.',
        'Cada um escolhe sua personagem — pode até repetir, até quatro Lunas! 💜'
      ]));
    corpo.appendChild(aviso(
      '🔔 O sininho de novidades',
      'rgba(255,217,77,.16)', 'rgba(255,217,77,.6)', [
        'O <b>sininho 🔔</b> fica no topo da primeira tela: é lá que chegam as ' +
        '<b>novidades</b> e as <b>atualizações</b> do jogo.',
        'Apareceu um <b>pontinho vermelho</b>? Tem novidade! Abre o sininho, lê, ' +
        'e o pontinho <b>some</b>.',
        'Planeta novo entra pelo sininho, sem baixar nada. Só quando muda o ' +
        'aplicativo — tipo ícone novo ou widget novo — é que o sininho pede ' +
        'para <b>atualizar e instalar</b>.'
      ]));

    corpo.appendChild(rotuloSecao('🪐 Os planetas'));

    CORPOS.forEach(function (c) {
      corpo.appendChild(acordeao(
        c.emoji + ' ' + c.nome,
        'linear-gradient(180deg,' + c.cor + '33,#141b4d)',
        'rgba(255,255,255,.3)',
        c.pronto ? null : 'em construção 🚧',
        function (conteudo) { conteudoPlaneta(c, conteudo); }));
    });

    overlay.appendChild(corpo);
    corpo.scrollTop = 0;
  }

  function conteudoPlaneta(c, dentro) {
    if (!c.pronto) {
      dentro.appendChild(el('div',
        'margin:0 0 14px;padding:14px;border-radius:24px;text-align:center;' +
        'background:rgba(255,217,77,.16);border:3px solid #ffd94d;' +
        'font-size:18px;font-weight:900;line-height:1.4',
        '🚧 Em construção, vem aí!'));
    }
    dentro.appendChild(secao('🪐 O que é ' + (c.id === 'sol' ? 'o Sol' : c.nome) + '?', c.planeta));
    dentro.appendChild(secao('🎮 Como é o jogo daqui?', [c.jogo]));
    dentro.appendChild(secao('🕹️ Como jogar', c.jogar));
    dentro.appendChild(secao('🧺 Coleta final', [
      c.id === 'brilho'
        ? 'O Planeta Brilho ' + c.coleta + ', para montar um Sistema Solar novo lá. ✨'
        : 'Terminando as 5 fases, a Luna colhe ' + c.coleta +
          ', coloca na nave e leva para o Planeta Brilho. ✨'
    ]));
    if (c.pronto && c.id !== 'brilho') {
      dentro.appendChild(secao('⭐ Funcionalidades', [
        '📚 Estudo com 5 perguntas destrava o jogo deste planeta.',
        '✈️ Voo de nave até aqui, com anéis e pouso.',
        '🌐 Dá para jogar em rede com até 4 pessoas, cada uma no seu celular.'
      ]));
    }
  }

  function secao(titulo, itens) {
    var caixa = el('div',
      'margin:0 0 14px;padding:16px;border-radius:24px;' +
      'background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.18)');
    caixa.appendChild(el('div',
      'font-size:19px;font-weight:900;margin-bottom:8px', titulo));
    itens.forEach(function (texto) {
      caixa.appendChild(el('p',
        'margin:6px 0;font-size:16.5px;font-weight:700;line-height:1.55', texto));
    });
    return caixa;
  }

  // ---------- botão na primeira tela ----------
  function inserirBotao() {
    if (document.getElementById('manualBtn')) return;
    // Primeira tela = tem "Criar minha sala" e "Entrar com código".
    var botoes = document.querySelectorAll('button');
    var sala = null, entrar = null;
    botoes.forEach(function (b) {
      var rotulo = b.getAttribute('aria-label') || '';
      if (rotulo.indexOf('Criar minha sala') === 0) sala = b;
      if (/Entrar com código/.test(b.textContent || '')) entrar = b;
    });
    if (!sala || !entrar) return;
    // Linha do Entrar com código (+ Teste do Oliver, quando houver):
    // o Manual entra logo abaixo dela, sem esconder nada.
    var linha = entrar.closest('div.flex') || entrar.parentElement;
    if (!linha || !linha.parentNode) return;
    var btn = el('button',
      'display:flex;align-items:center;justify-content:center;width:100%;' +
      'min-height:56px;margin-top:10px;box-sizing:border-box;' +
      'border:3px solid rgba(255,255,255,.35);border-radius:999px;' +
      'background:linear-gradient(180deg,#38bdf8,#0369a1);color:#fff;' +
      'font-size:20px;font-weight:900;cursor:pointer;' +
      'box-shadow:0 6px 0 rgba(0,0,0,.3)', '📖 Manual');
    btn.type = 'button';
    btn.id = 'manualBtn';
    btn.setAttribute('aria-label', 'Abrir o Manual do jogo: os planetas, como jogar e as funcionalidades');
    btn.addEventListener('click', abrir);
    linha.parentNode.insertBefore(btn, linha.nextSibling);
  }

  var pendente = false;
  var observador = new MutationObserver(function () {
    if (pendente) return;
    pendente = true;
    setTimeout(function () { pendente = false; inserirBotao(); }, 200);
  });
  function iniciar() {
    inserirBotao();
    observador.observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
