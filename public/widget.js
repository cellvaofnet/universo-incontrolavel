/* Universo Incontrolável — widgets Estudar/Jogar (Oliver, 01/01/2027) v13.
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
  function enviar() {
    if (!window.AndroidWidgets || !window.AndroidWidgets.save) return;
    var perfil = json('universo-em-rede-profile');
    var stats = json('universo-em-rede-stats');
    var dados = {
      planeta: PLANETAS[perfil.planet] || 'Sol',
      nivel: NIVEIS[ler('universo-em-rede-nivel-estudos')] || 'Ajudante',
      ultimoEstudo: stats.lastDay || '',
      hoje: stats.todayAnswered || 0,
      sequencia: stats.streak || 0,
      xp: stats.xp || 0,
      respondidas: stats.answered || 0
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
    document.addEventListener('click', function () { setTimeout(enviar, 600); }, true);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) enviar();
    });
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
