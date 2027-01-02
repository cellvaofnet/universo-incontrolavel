/* Universo Incontrolável — botão Sair (pedido de Oliver, 01/01/2027 22h15).
   Botão vermelho em cima, do lado esquerdo, só na primeira tela
   (a que tem "Criar minha sala" e "Entrar com código"), sem esconder
   o sininho nem a foto, que ficam do lado direito.
   Tocar: no aplicativo Android fecha o aplicativo (AndroidApp.fechar);
   na web tenta fechar a aba e, se o navegador não deixar, volta. */
(function () {
  'use strict';

  function primeiraTela() {
    var sala = false, entrar = false;
    document.querySelectorAll('button').forEach(function (b) {
      var rotulo = b.getAttribute('aria-label') || '';
      if (rotulo.indexOf('Criar minha sala') === 0) sala = true;
      if (/Entrar com código/.test(b.textContent || '')) entrar = true;
    });
    return sala && entrar;
  }

  function sair() {
    try {
      if (window.AndroidApp && window.AndroidApp.fechar) {
        window.AndroidApp.fechar();
        return;
      }
    } catch (e) { /* cai para o caminho da web */ }
    try { window.close(); } catch (e) {}
    // Aba aberta pela pessoa não fecha por script: volta uma página.
    setTimeout(function () {
      if (window.history && window.history.length > 1) window.history.back();
    }, 150);
  }

  function atualizar() {
    var btn = document.getElementById('sairBtn');
    if (!primeiraTela()) {
      if (btn) btn.remove();
      return;
    }
    if (btn) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sairBtn';
    btn.textContent = '✕ Sair';
    btn.setAttribute('aria-label', 'Sair do jogo e fechar o aplicativo');
    btn.style.cssText =
      'position:fixed;z-index:9999;' +
      'top:calc(env(safe-area-inset-top, 0px) + 12px);' +
      'left:calc(env(safe-area-inset-left, 0px) + 12px);' +
      'min-height:48px;padding:10px 22px;box-sizing:border-box;' +
      'border:3px solid rgba(255,255,255,.45);border-radius:999px;' +
      'background:linear-gradient(180deg,#ef4444,#b91c1c);color:#fff;' +
      'font-size:19px;font-weight:900;cursor:pointer;' +
      'box-shadow:0 6px 0 rgba(0,0,0,.3);touch-action:manipulation';
    btn.addEventListener('click', sair);
    document.body.appendChild(btn);
  }

  var pendente = false;
  var observador = new MutationObserver(function () {
    if (pendente) return;
    pendente = true;
    setTimeout(function () { pendente = false; atualizar(); }, 150);
  });
  function iniciar() {
    atualizar();
    observador.observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
