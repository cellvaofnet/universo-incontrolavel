/* Universo Incontrolável — widgets Estudar/Jogar (Oliver, 01/01/2027) v14.
   v14 (Oliver 20h48): nada de rosto triste — Luna sempre animada
   chamando; fez a ação hoje (estudou/jogou), Luna ainda mais feliz
   comemorando no widget. Aqui também se guarda o dia em que jogou
   (entrou num planeta/fase/voo) e a sequência de dias jogando.
   v21 (Oliver 21h30): guarda o instante em que estudou/jogou pela
   última vez; antes de 8 horas sem mexer o widget mostra só as
   imagens, e a partir de 8 horas aparecem as frases convidando.
   Manda o progresso guardado neste aparelho para os widgets da tela
   inicial (ponte AndroidWidgets do aplicativo) e abre Estudos/Jogar
   quando o toque vem do widget (?abrir=estudos|jogar). Sem internet
   nova, sem conta: só lê o que o jogo já guardou no celular. */
(function () {
  'use strict';
  var PLANETAS = { sol: 'Sol', mercurio: 'Mercúrio', venus: 'Vênus', terra: 'Terra',
    marte: 'Marte', jupiter: 'Júpiter', saturno: 'Saturno', urano: 'Urano',
    netuno: 'Netuno', plutao: 'Plutão' };
  var NIVEIS = { ajudante: 'Ajudante', fisico: 'Físico', astronauta: 'Astronauta' };
  function ler(chave) { try { return localStorage.getItem(chave) || ''; } catch (e) { return ''; } }
  function json(chave) { try { return JSON.parse(ler(chave) || '{}'); } catch (e) { return {}; } }
  var ultimo = '';
  function hojeStr() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function ontemStr() {
    var d = new Date(); d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  // Jogou hoje: guardado neste aparelho quando entra num planeta,
  // numa fase ou no voo de nave. Sequência = dias seguidos jogando.
  var CHAVE_JOGO = 'universo-widget-jogar';
  function jogoStats() { return json(CHAVE_JOGO); }
  function marcarJogou() {
    var st = jogoStats(), hoje = hojeStr();
    st.ultimoMomento = Date.now();
    if (st.ultimoDia === hoje) {
      try { localStorage.setItem(CHAVE_JOGO, JSON.stringify(st)); } catch (e) {}
      enviar();
      return;
    }
    st.sequencia = (st.ultimoDia === ontemStr() ? (st.sequencia || 0) + 1 : 1);
    st.ultimoDia = hoje;
    try { localStorage.setItem(CHAVE_JOGO, JSON.stringify(st)); } catch (e) {}
    enviar();
  }
  // Último instante estudando: quando o total de respostas aumenta.
  var CHAVE_ESTUDO = 'universo-widget-estudar';
  function momentoEstudo(stats) {
    var st = json(CHAVE_ESTUDO);
    var respondidas = stats.answered || 0;
    if (st.respondidas === undefined) {
      st.respondidas = respondidas;
      // Já estudou antes desta versão: sem hora certa, fica 0 e o
      // widget usa a data; da próxima resposta em diante, hora exata.
      st.ultimoMomento = st.ultimoMomento || 0;
      try { localStorage.setItem(CHAVE_ESTUDO, JSON.stringify(st)); } catch (e) {}
    } else if (respondidas > st.respondidas) {
      st.respondidas = respondidas;
      st.ultimoMomento = Date.now();
      try { localStorage.setItem(CHAVE_ESTUDO, JSON.stringify(st)); } catch (e) {}
    }
    return st.ultimoMomento || 0;
  }
  function enviar() {
    if (!window.AndroidWidgets || !window.AndroidWidgets.save) return;
    var perfil = json('universo-em-rede-profile');
    var stats = json('universo-em-rede-stats');
    var jogo = jogoStats();
    var dados = {
      planeta: PLANETAS[perfil.planet] || 'Sol',
      nivel: NIVEIS[ler('universo-em-rede-nivel-estudos')] || 'Ajudante',
      ultimoEstudo: stats.lastDay || '',
      // todayAnswered só vale se for de hoje mesmo.
      hoje: stats.todayDay === hojeStr() ? (stats.todayAnswered || 0) : 0,
      sequencia: stats.streak || 0,
      xp: stats.xp || 0,
      respondidas: stats.answered || 0,
      ultimoJogo: jogo.ultimoDia || '',
      jogouHoje: jogo.ultimoDia === hojeStr() ? 1 : 0,
      sequenciaJogo: jogo.sequencia || 0,
      ultimoEstudoMomento: momentoEstudo(stats),
      ultimoJogoMomento: jogo.ultimoMomento || 0
    };
    var texto = JSON.stringify(dados);
    if (texto === ultimo) return;
    ultimo = texto;
    try { window.AndroidWidgets.save(texto); } catch (e) {}
  }

  // Toque no widget: abre direto Estudos ou Jogar (planeta atual).
  function abrirPedido() {
    var abrir = '';
    try { abrir = new URLSearchParams(window.location.search).get('abrir') || ''; } catch (e) {}
    if (abrir !== 'estudos' && abrir !== 'jogar') return;
    var tentativas = 0;
    var timer = setInterval(function () {
      tentativas++;
      if (tentativas > 40) { clearInterval(timer); return; }
      var botoes = document.querySelectorAll('button');
      for (var i = 0; i < botoes.length; i++) {
        var rotulo = (botoes[i].getAttribute('aria-label') || '') + ' ' +
          (botoes[i].textContent || '');
        var quer = abrir === 'estudos' ? /Estudos/ : /Jogar/;
        // Botões grandes da primeira tela (não os de sala/código).
        if (quer.test(rotulo) && /Criar minha sala|Entrar com código/.test(
            document.body.textContent || '')) {
          clearInterval(timer);
          botoes[i].click();
          if (abrir === 'jogar') abrirPlanetaAtual();
          return;
        }
      }
    }, 300);
  }
  function abrirPlanetaAtual() {
    var perfil = json('universo-em-rede-profile');
    var nome = PLANETAS[perfil.planet] || 'Sol';
    var tentativas = 0;
    var timer = setInterval(function () {
      tentativas++;
      if (tentativas > 20) { clearInterval(timer); return; }
      var botoes = document.querySelectorAll('button');
      for (var i = 0; i < botoes.length; i++) {
        var rotulo = (botoes[i].getAttribute('aria-label') || '');
        if (rotulo.indexOf('Jogar: ' + nome) === 0 && !botoes[i].disabled) {
          clearInterval(timer);
          botoes[i].click();
          return;
        }
      }
    }, 300);
  }

  function iniciar() {
    enviar();
    abrirPedido();
    setInterval(enviar, 4000);
    document.addEventListener('click', function (ev) {
      // Entrou para jogar de verdade (planeta, fase ou voo de nave):
      // marca o dia para a Luna ficar ainda mais feliz no widget.
      var alvo = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (alvo) {
        var rotulo = (alvo.getAttribute('aria-label') || '') + ' ' +
          (alvo.textContent || '');
        if (/Jogar:|Voo de nave|Fase \d|Missão \d|Corrida \d/.test(rotulo)) {
          setTimeout(marcarJogou, 400);
        }
      }
      setTimeout(enviar, 600);
    }, true);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) enviar();
    });
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
