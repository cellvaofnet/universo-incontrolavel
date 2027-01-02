// Universo Incontrolável — servidor próprio (Render), sem faixa do Muse.
// Serve o jogo (public/index.html), o APK em /baixar e a API de salas em rede.
// Salas: até 4 jogadores, código de sala, foto/nome só dentro da sala
// (apagados ao sair / sala expira). Sem cadastro, sem senha.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const APK_FILE = path.join(PUBLIC_DIR, 'downloads', 'universo-incontrolavel-v31.apk');
// APK da versão do Oliver fica CIFRADO fora de public/ (private/): o
// repositório é público, então o arquivo só abre com o código dele,
// validado aqui no servidor. Token de download: curto (30 min), reutilizável
// dentro da validade — tentativa que não baixa não queima o link.
const APK_OLIVER_ENC = path.join(__dirname, 'private', 'universo-oliver.apk.enc');
const OLIVER_SALT = Buffer.from('9f37cb12da710fc0eb2241b154df8bf7', 'hex');
const OLIVER_HASH = Buffer.from('accbb15a50f63372c870348d5b5c99c0f438de1e4f6538b50cd3e29b7a60f7e2', 'hex');
const APP_VERSION = {
  convidado: { versionCode: 41, versionName: '3.1', notas: [
    'Widget grande 4x3 consertado: Estudar de um lado e Jogar do outro, sem ficar preto; lista de widgets mostrando as imagens certas da Luna estudando e no carrinho 📚🚗',
    'Widget Estudar com a mesma Luna do carro: rostinho fino e jovem, presilha de pêssego, na mesinha com livro aberto e lápis, Sirius do lado; no dois em um, Estudar de um lado e Jogar no carrinho do outro 📚🍑',
    'Luna da foto que você mandou, rostinho fino e jovem de desenho com a presilha de pêssego original, no carrinho lilás claro: painel de luxo na diagonal, dois bancos, janela do outro lado com paisagem, cotovelo na porta e Sirius em pé no banco do passageiro com as patinhas no painel 🚗🍑',
    'Luna com rostinho de menina, bem mais jovem, no carrinho inventado lilás claro: painel de luxo na diagonal, dois bancos, janela do outro lado com paisagem, cotovelo na porta e Sirius em pé no banco do passageiro com as patinhas no painel 🚗✨',
    'Imagem do Jogar melhorada: câmera avançando na diagonal, painel de luxo inteiro, os dois bancos e a janela do outro lado com a paisagem; Luna de cotovelo na porta e Sirius em pé no banco do passageiro, patinhas no painel, no carrinho inventado lilás claro 🚗✨',
    'Botão vermelho Sair em cima, do lado esquerdo da primeira tela: tocou, o aplicativo fecha 🔴',
    'Luna no carro de lado, bem de perto: braço para fora da janela com o cotovelo na porta, Sirius do lado do passageiro em pé no banco com as patas no painel de luxo, os dois olhando para você, no widget Jogar e no dois em um 🚗💜',
    'Amarela a partir de 8 horas sem mexer, com frases convidando; vermelha a partir de 12 horas, várias frases chamando; fez hoje, fogos no céu 🎆',
    'Depois de baixar, toca no aviso e em Instalar até aparecer Concluído.'] },
  oliver: { versionCode: 26, versionName: '2.4-oliver', notas: [
    'Widget Estudar com a mesma Luna do carro: rostinho fino e jovem, presilha de pêssego, na mesinha com livro aberto e lápis, Sirius do lado; no dois em um, Estudar de um lado e Jogar no carrinho do outro 📚🍑',
    'Luna da foto que você mandou, rostinho fino e jovem de desenho com a presilha de pêssego original, no carrinho lilás claro: painel de luxo na diagonal, dois bancos, janela do outro lado com paisagem, cotovelo na porta e Sirius em pé no banco do passageiro com as patinhas no painel 🚗🍑',
    'Luna com rostinho de menina, bem mais jovem, no carrinho inventado lilás claro: painel de luxo na diagonal, dois bancos, janela do outro lado com paisagem, cotovelo na porta e Sirius em pé no banco do passageiro com as patinhas no painel 🚗✨',
    'Imagem do Jogar melhorada: câmera avançando na diagonal, painel de luxo inteiro, os dois bancos e a janela do outro lado com a paisagem; Luna de cotovelo na porta e Sirius em pé no banco do passageiro, patinhas no painel, no carrinho inventado lilás claro 🚗✨',
    'Botão vermelho Sair em cima, do lado esquerdo da primeira tela: tocou, o aplicativo fecha 🔴',
    'Luna no carro de lado, bem de perto: braço para fora da janela com o cotovelo na porta, Sirius do lado do passageiro em pé no banco com as patas no painel de luxo, os dois olhando para você, no widget Jogar e no dois em um 🚗💜',
    'Amarela a partir de 8 horas sem mexer, com frases convidando; vermelha a partir de 12 horas, várias frases chamando; fez hoje, fogos no céu; Compartilhar e Teste como sempre 🎆',
    'Depois de baixar, toca no aviso e em Instalar até aparecer Concluído.'] },
};
const tokensOliver = new Map(); // token -> validade (ms)
let apkOliverClaro = null;      // APK decifrado em memória após código certo
const tentativas = new Map();   // ip -> [instantes]
function normalizarCodigo(c) {
  return String(c || '').trim().toLowerCase().replace(/\s+/g, '-');
}
function codigoConfere(codigo) {
  const h = crypto.scryptSync(normalizarCodigo(codigo), OLIVER_SALT, 32);
  return crypto.timingSafeEqual(h, OLIVER_HASH);
}
function decifrarApkOliver(codigo) {
  if (apkOliverClaro) return apkOliverClaro;
  const bruto = fs.readFileSync(APK_OLIVER_ENC);
  // formato: 'UIO1' + salt(16) + iv(12) + tag(16) + texto cifrado
  if (bruto.subarray(0, 4).toString() !== 'UIO1') throw new Error('formato');
  const salt = bruto.subarray(4, 20), iv = bruto.subarray(20, 32), tag = bruto.subarray(32, 48);
  const chave = crypto.scryptSync(normalizarCodigo(codigo), salt, 32);
  const dec = crypto.createDecipheriv('aes-256-gcm', chave, iv);
  dec.setAuthTag(tag);
  apkOliverClaro = Buffer.concat([dec.update(bruto.subarray(48)), dec.final()]);
  return apkOliverClaro;
}
const MAX_BODY = 4 * 1024 * 1024;
const ROOM_TTL_MS = 6 * 60 * 60 * 1000; // sala some 6h depois de criada

// ---------- salas em memória (efêmeras por desenho: jogo, não cadastro) ----------
const rooms = new Map(); // code -> {code, createdAt, players:Map, state, version}
function newCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += abc[crypto.randomInt(abc.length)];
  return rooms.has(c) ? newCode() : c;
}
function cleanRooms() {
  const now = Date.now();
  for (const [code, r] of rooms) if (now - r.createdAt > ROOM_TTL_MS) rooms.delete(code);
}
setInterval(cleanRooms, 10 * 60 * 1000).unref();
function roomView(r) {
  return {
    code: r.code, version: r.version, state: r.state,
    players: [...r.players.values()].map(p => ({
      id: p.id, name: p.name, photo: p.photo || null,
      character: p.character || null, host: !!p.host, data: p.data || null,
    })),
  };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.apk': 'application/vnd.android.package-archive' };

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(new Error('grande')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { resolve({}); } });
    req.on('error', reject);
  });
}

async function api(req, res, url) {
  if (url.pathname === '/api/health') return sendJson(res, 200, { ok: true, app: 'universo-incontrolavel' });
  if (url.pathname === '/api/app-version')
    return sendJson(res, 200, { ok: true, convidado: APP_VERSION.convidado, oliver: APP_VERSION.oliver });
  if (url.pathname === '/api/oliver/verificar' && req.method === 'POST') {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const agora = Date.now();
    const lista = (tentativas.get(ip) || []).filter(t => agora - t < 15 * 60 * 1000);
    if (lista.length >= 8) return sendJson(res, 429, { ok: false, erro: 'Muitas tentativas. Espera 15 minutos e tenta de novo.' });
    const b = await readBody(req);
    if (!b.codigo || !codigoConfere(b.codigo)) {
      lista.push(agora); tentativas.set(ip, lista);
      return sendJson(res, 401, { ok: false, erro: 'Código não confere. Confere e tenta de novo.' });
    }
    try { decifrarApkOliver(b.codigo); }
    catch { return sendJson(res, 500, { ok: false, erro: 'Não consegui preparar a atualização. Tenta de novo daqui a pouco.' }); }
    const token = crypto.randomBytes(24).toString('hex');
    tokensOliver.set(token, agora + 30 * 60 * 1000);
    return sendJson(res, 200, { ok: true, token, versionName: APP_VERSION.oliver.versionName });
  }
  const m = url.pathname.match(/^\/api\/rooms(?:\/([A-Za-z0-9]+))?(?:\/(join|leave|state|player))?$/);
  if (!m) return sendJson(res, 404, { error: 'não encontrado' });
  cleanRooms();
  if (req.method === 'POST' && !m[1]) { // criar sala
    const b = await readBody(req);
    const code = newCode();
    const id = crypto.randomUUID();
    const room = { code, createdAt: Date.now(), version: 1, state: b.state || null,
      players: new Map([[id, { id, name: String(b.name || 'Viajante').slice(0, 40),
        photo: b.photo || null, character: b.character || null, host: true, data: b.data || null }]]) };
    rooms.set(code, room);
    return sendJson(res, 201, { playerId: id, room: roomView(room) });
  }
  const room = rooms.get(String(m[1] || '').toUpperCase());
  if (!room) return sendJson(res, 404, { error: 'sala não encontrada' });
  if (req.method === 'GET' && !m[2]) return sendJson(res, 200, { room: roomView(room) });
  const b = await readBody(req);
  if (m[2] === 'join') {
    if (room.players.size >= 4 && !room.players.has(b.playerId))
      return sendJson(res, 409, { error: 'sala cheia (4 jogadores)' });
    const id = b.playerId && room.players.has(b.playerId) ? b.playerId : crypto.randomUUID();
    const old = room.players.get(id);
    room.players.set(id, { id, name: String(b.name || (old && old.name) || 'Viajante').slice(0, 40),
      photo: b.photo !== undefined ? b.photo : (old && old.photo) || null,
      character: b.character || (old && old.character) || null,
      host: !!(old && old.host), data: b.data || (old && old.data) || null });
    room.version++;
    return sendJson(res, 200, { playerId: id, room: roomView(room) });
  }
  if (m[2] === 'leave') { // sair apaga foto/nome da sala
    if (b.playerId) room.players.delete(b.playerId);
    room.version++;
    if (!room.players.size) rooms.delete(room.code);
    return sendJson(res, 200, { ok: true });
  }
  if (m[2] === 'state') { room.state = b.state; room.version++; return sendJson(res, 200, { room: roomView(room) }); }
  if (m[2] === 'player') {
    const p = room.players.get(b.playerId);
    if (!p) return sendJson(res, 404, { error: 'jogador não está na sala' });
    if (b.data !== undefined) p.data = b.data;
    if (b.character) p.character = b.character;
    if (b.name) p.name = String(b.name).slice(0, 40);
    room.version++;
    return sendJson(res, 200, { room: roomView(room) });
  }
  return sendJson(res, 404, { error: 'não encontrado' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname === '/atualizar/oliver' || url.pathname === '/baixar') {
      let dados = null, tamanho = 0;
      if (url.pathname === '/atualizar/oliver') {
        const token = url.searchParams.get('t') || '';
        const validade = tokensOliver.get(token);
        if (!validade || validade < Date.now() || !apkOliverClaro) {
          if (validade) tokensOliver.delete(token);
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Link de atualização vencido. Abre o sininho no jogo e toca em Atualizar de novo.');
        }
        dados = apkOliverClaro; tamanho = dados.length;
      } else {
        if (!fs.existsSync(APK_FILE)) { res.writeHead(404); return res.end('APK ainda não publicado'); }
        tamanho = fs.statSync(APK_FILE).size;
      }
      // Download retomável (Range) e HEAD, para o navegador do celular
      // não travar nem recomeçar do zero se a conexão cair.
      const cabecalhos = { 'Content-Type': MIME['.apk'],
        'Content-Disposition': 'attachment; filename="universo-incontrolavel-v31.apk"',
        'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff' };
      let inicio = 0, fim = tamanho - 1, status = 200;
      const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (faixa && (faixa[1] || faixa[2])) {
        if (faixa[1]) { inicio = Number(faixa[1]); if (faixa[2]) fim = Math.min(Number(faixa[2]), fim); }
        else inicio = Math.max(0, tamanho - Number(faixa[2]));
        if (inicio > fim || inicio >= tamanho) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + tamanho });
          return res.end();
        }
        status = 206;
        cabecalhos['Content-Range'] = 'bytes ' + inicio + '-' + fim + '/' + tamanho;
      }
      cabecalhos['Content-Length'] = fim - inicio + 1;
      res.writeHead(status, cabecalhos);
      if (req.method === 'HEAD') return res.end();
      if (dados) return res.end(dados.subarray(inicio, fim + 1));
      return fs.createReadStream(APK_FILE, { start: inicio, end: fim }).pipe(res);
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.join(PUBLIC_DIR, rel);
    if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      // rota do jogo (convite/sala) cai na página principal
      const index = path.join(PUBLIC_DIR, 'index.html');
      if (fs.existsSync(index)) {
        res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store, no-cache, must-revalidate' });
        return fs.createReadStream(index).pipe(res);
      }
      res.writeHead(404); return res.end('não encontrado');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': ['.html', '.js', '.css', '.webmanifest'].includes(path.extname(file))
        ? 'no-store, no-cache, must-revalidate' : 'public, max-age=86400' });
    fs.createReadStream(file).pipe(res);
  } catch (e) { res.writeHead(500); res.end('erro'); }
});
server.listen(PORT, () => console.log('Universo Incontrolável na porta ' + PORT));
