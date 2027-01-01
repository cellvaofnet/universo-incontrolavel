/* Universo Incontrolável — atualização pelo sininho (Oliver, 01/01/2027).
   O conteúdo do jogo já vem do servidor: ao abrir, já está atualizado.
   Este script só cuida do APLICATIVO: quando sai versão nova do APK,
   o sininho ganha pontinho e, tocando nele, aparece o que mudou e o
   botão Atualizar, que baixa o APK certo direto do servidor.
   Convidado baixa /baixar. O aparelho do Oliver (código dele, validado
   no servidor) baixa a versão dele, com Compartilhar e Teste.
   Sem atualização: "Você já está com a versão mais nova". */
(function () {
  'use strict';
  var ORIGEM = 'https://universo-incontrolavel.onrender.com';
  var CHAVE_DONO = 'universo-incontrolavel-dono';
  var CHAVE_CODIGO = 'universo-oliver-codigo';
  var info = null;          // resposta de /api/app-version
  var tokenOliver = null;   // token curto p/ baixar a versão do Oliver

  function ehApp() {
    return !!(window.AndroidApp || /UniversoIncontrolavelApp/.test(navigator.userAgent));
  }
  function versaoInstalada() {
    try {
      if (window.AndroidApp && window.AndroidApp.versionCode) {
        return Number(window.AndroidApp.versionCode()) || 0;
      }
    } catch (e) {}
    var m = /UniversoIncontrolavelApp\/[\d.]+\s*\((\d+);/.exec(navigator.userAgent);
    if (m) return Number(m[1]) || 0;
    return ehApp() ? 3 : 0; // aplicativo antigo, sem ponte de versão
  }
  function sabor() {
    // A marca/código guardados neste aparelho vencem o sabor do APK:
    // Oliver pode ter atualizado pelo /baixar (APK convidado) e continua
    // sendo a versão dele, com Compartilhar e Teste. Convidado, sem
    // marca nem código, nunca vê Compartilhar nem Teste.
    try {
      if (localStorage.getItem(CHAVE_DONO) === '1' || localStorage.getItem(CHAVE_CODIGO)) {
        localStorage.setItem(CHAVE_DONO, '1');
        return 'oliver';
      }
    } catch (e) {}
    try {
      if (window.AndroidApp && window.AndroidApp.flavor &&
          String(window.AndroidApp.flavor()) === 'oliver') return 'oliver';
    } catch (e) {}
    return 'convidado';
  }
  function codigoGuardado() {
    try { return localStorage.getItem(CHAVE_CODIGO) || ''; } catch (e) { return ''; }
  }
  function temAtualizacao() {
    if (!info || !ehApp()) return false;
    var alvo = sabor() === 'oliver' ? info.oliver : info.convidado;
    return !!alvo && versaoInstalada() < alvo.versionCode;
  }

  function buscarInfo() {
    return fetch('/api/app-version', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) { info = j; marcarSininho(); return j; })
      .catch(function () { return null; });
  }

  function marcarSininho() {
    if (!temAtualizacao() || document.querySelector('.app-update-dot')) return;
    var botoes = document.querySelectorAll('button[aria-label^="Atualiza"]');
    botoes.forEach(function (b) {
      if (b.querySelector('.app-update-dot')) return;
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      var dot = document.createElement('span');
      dot.className = 'app-update-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.style.cssText = 'position:absolute;right:2px;top:2px;width:14px;height:14px;' +
        'border-radius:50%;background:#ff3b5c;border:2px solid #0a0f2e;pointer-events:none';
      b.appendChild(dot);
    });
  }

  function urlNavegador(url) {
    // Aplicativo antigo (WebView sem ponte de download): ele só deixa sair
    // para o navegador do celular quando o endereço NÃO começa com o
    // https do jogo; esquema de outro navegador não abre no Android e o botão ficava
    // travado em "Baixando…". Com http:// ele abre o navegador, o servidor
    // redireciona para https e o navegador baixa o APK com aviso.
    return url.replace(/^https:\/\//, 'http://');
  }
  function baixar(url) {
    // Aplicativo novo: ponte nativa baixa e avisa na barra do celular.
    try {
      if (window.AndroidApp && window.AndroidApp.baixar) { window.AndroidApp.baixar(url); return true; }
    } catch (e) {}
    try {
      window.location.href = urlNavegador(url);
      return true;
    } catch (e) { return false; }
  }

  function verificarCodigo(codigo) {
    return fetch('/api/oliver/verificar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: codigo })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }

  function montarCaixa(dialogo) {
    if (dialogo.querySelector('#appUpdateBox')) return;
    var caixa = document.createElement('div');
    caixa.id = 'appUpdateBox';
    caixa.style.cssText = 'margin:12px 0;padding:14px;border-radius:18px;' +
      'background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.18);' +
      'font-weight:700;line-height:1.45';
    var titulo = dialogo.querySelector('p');
    if (titulo && titulo.parentNode) titulo.parentNode.insertBefore(caixa, titulo.nextSibling);
    else dialogo.appendChild(caixa);
    preencher(caixa);
  }

  function preencher(caixa) {
    function htmlAtualizar(alvo, rotuloBotao, semTitulo) {
      var notas = (alvo.notas || []).map(function (n) {
        return '<li style="margin:4px 0">' + n + '</li>';
      }).join('');
      return (semTitulo ? '' :
        '<div style="font-size:18px;font-weight:900">⬆️ Tem atualização do aplicativo</div>' +
        '<div style="margin-top:4px">Versão nova: ' + alvo.versionName + '. O jogo já abre ' +
        'atualizado do servidor; isto aqui atualiza o aplicativo instalado.</div>') +
        (notas ? '<ul style="margin:8px 0 8px 18px;padding:0">' + notas + '</ul>' : '') +
        '<button type="button" id="appUpdateBtn" style="display:block;width:100%;min-height:52px;' +
        'border:0;border-radius:999px;background:linear-gradient(180deg,#ffd94d,#f5a623);' +
        'color:#241a00;font-size:18px;font-weight:900;cursor:pointer">' + rotuloBotao + '</button>' +
        '<div id="appUpdateMsg" role="status" style="margin-top:8px;font-size:14px"></div>';
    }
    function ligarBotao(oliver) {
      var btn = caixa.querySelector('#appUpdateBtn');
      var msg = caixa.querySelector('#appUpdateMsg');
      if (!btn) return;
      var rotulo = btn.textContent;
      btn.addEventListener('click', function () {
        btn.disabled = true;
        btn.textContent = '🔄 Preparando o download…';
        if (msg) msg.textContent = '';
        // Token novo a cada toque (código guardado): nenhuma tentativa
        // queima o link, e tocar de novo sempre gera um link válido.
        var promessa = oliver
          ? verificarCodigo(codigoGuardado()).then(function (r) {
              if (!r.ok || !r.j || !r.j.ok) throw new Error('codigo');
              tokenOliver = r.j.token;
              return ORIGEM + '/atualizar/oliver?t=' + encodeURIComponent(tokenOliver);
            })
          : Promise.resolve(ORIGEM + '/baixar');
        promessa.then(function (url) {
          btn.textContent = '⬇️ Abrindo o download…';
          if (!baixar(url)) throw new Error('abrir');
          if (msg) msg.innerHTML = 'O navegador do celular vai abrir e baixar. ' +
            'Quando terminar, toca no aviso de download e em <b>Instalar</b>. ' +
            'Se não abrir nada, toca neste link:<br>' +
            '<a href="' + urlNavegador(url) + '" style="color:#ffd94d;word-break:break-all;' +
            'font-size:13px">Baixar a atualização</a>';
          // Nunca fica travado: volta a ser botão de tentar de novo.
          setTimeout(function () {
            btn.disabled = false;
            btn.textContent = '⬆️ Não baixou? Toca para tentar de novo';
          }, 4000);
        }).catch(function () {
          btn.disabled = false;
          btn.textContent = rotulo;
          if (msg) msg.textContent = 'Não consegui preparar o download agora. ' +
            'Confere a internet e toca no botão de novo.';
        });
      });
    }
    function entradaOliver() {
      // Caminho discreto, só para o Oliver virar versão dele uma vez.
      try {
        if (window.AndroidApp && window.AndroidApp.flavor &&
            String(window.AndroidApp.flavor()) === 'oliver') return '';
      } catch (e) {}
      if (sabor() === 'oliver' && codigoGuardado()) return '';
      return '<div style="margin-top:12px;text-align:right">' +
        '<button type="button" id="souOliverBtn" style="background:none;border:0;color:inherit;' +
        'opacity:.55;font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline">' +
        'Sou o Oliver</button></div>' +
        '<div id="souOliverBox" style="display:none;margin-top:8px">' +
        '<label style="display:block;font-size:14px;margin-bottom:6px">Código do Oliver:</label>' +
        '<input id="souOliverCodigo" type="password" autocomplete="off" ' +
        'style="width:100%;box-sizing:border-box;min-height:48px;border-radius:12px;border:2px solid rgba(255,255,255,.3);' +
        'background:rgba(0,0,0,.35);color:#fff;font-size:17px;padding:8px 12px" />' +
        '<button type="button" id="souOliverOk" style="display:block;width:100%;min-height:50px;margin-top:8px;' +
        'border:0;border-radius:999px;background:linear-gradient(180deg,#a78bfa,#6d28d9);color:#fff;' +
        'font-size:17px;font-weight:900;cursor:pointer">Liberar minha versão</button>' +
        '<div id="souOliverMsg" role="status" style="margin-top:8px;font-size:14px"></div></div>';
    }
    function ligarEntradaOliver() {
      var btn = caixa.querySelector('#souOliverBtn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var box = caixa.querySelector('#souOliverBox');
        box.style.display = 'block';
        btn.style.display = 'none';
        var campo = caixa.querySelector('#souOliverCodigo');
        if (campo) campo.focus();
      });
      caixa.querySelector('#souOliverOk').addEventListener('click', function () {
        var campo = caixa.querySelector('#souOliverCodigo');
        var msg = caixa.querySelector('#souOliverMsg');
        var codigo = (campo.value || '').trim();
        if (!codigo) { msg.textContent = 'Digita o código primeiro.'; return; }
        msg.textContent = 'Conferindo…';
        verificarCodigo(codigo).then(function (r) {
          if (!r.ok || !r.j || !r.j.ok) {
            msg.textContent = (r.j && r.j.erro) || 'Código não confere. Confere e tenta de novo.';
            return;
          }
          tokenOliver = r.j.token;
          try {
            localStorage.setItem(CHAVE_DONO, '1');
            localStorage.setItem(CHAVE_CODIGO, codigo);
          } catch (e) {}
          caixa.innerHTML =
            '<div style="font-size:18px;font-weight:900">💜 Pronto, Oliver!</div>' +
            '<div style="margin-top:4px">Sua versão foi liberada neste celular: o botão ' +
            '<b>Compartilhar</b> e o <b>Teste</b> aparecem quando você fechar e abrir o ' +
            'aplicativo de novo. Para deixar tudo certo de vez, atualiza o aplicativo agora:</div>' +
            htmlAtualizar(info.oliver, '⬆️ Atualizar para a minha versão', true);
          ligarBotao(true);
        }).catch(function () {
          msg.textContent = 'Não consegui falar com o servidor. Tenta de novo daqui a pouco.';
        });
      });
    }

    if (!ehApp()) {
      caixa.innerHTML = '<div style="font-size:17px;font-weight:900">✅ Você já está com a versão mais nova</div>' +
        '<div style="margin-top:4px">O jogo abre sempre atualizado, direto do servidor.</div>' +
        entradaOliver();
      ligarEntradaOliver();
      return;
    }
    if (!info) {
      caixa.innerHTML = '<div>🔄 Conferindo se tem atualização do aplicativo…</div>';
      buscarInfo().then(function () { preencher(caixa); });
      return;
    }
    if (!temAtualizacao()) {
      caixa.innerHTML = '<div style="font-size:17px;font-weight:900">✅ Você já está com a versão mais nova</div>' +
        '<div style="margin-top:4px">Aplicativo na versão ' +
        (sabor() === 'oliver' ? info.oliver.versionName : info.convidado.versionName) +
        ' e o jogo sempre atualizado do servidor.</div>' + entradaOliver();
      ligarEntradaOliver();
      return;
    }
    if (sabor() === 'oliver') {
      // Já é o aparelho do Oliver: o botão pede token novo a cada toque.
      caixa.innerHTML = htmlAtualizar(info.oliver, '⬆️ Atualizar agora');
      if (codigoGuardado()) ligarBotao(true);
      else { caixa.innerHTML += entradaOliver(); ligarEntradaOliver(); }
      return;
    }
    caixa.innerHTML = htmlAtualizar(info.convidado, '⬆️ Atualizar agora') + entradaOliver();
    ligarBotao(false);
    ligarEntradaOliver();
  }

  // Observa o diálogo do sininho (React) e injeta a caixa de atualização.
  var pendente = false;
  var observador = new MutationObserver(function () {
    if (pendente) return;
    pendente = true;
    setTimeout(function () {
      pendente = false;
      var titulo = document.getElementById('updates-title');
      if (titulo) {
        var dialogo = titulo.closest('[role="dialog"]') || titulo.parentElement;
        if (dialogo) montarCaixa(dialogo);
      }
      marcarSininho();
    }, 250);
  });
  function iniciar() {
    sabor(); // restaura a marca do Oliver se o código ficou guardado
    observador.observe(document.body, { childList: true, subtree: true });
    buscarInfo();
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
