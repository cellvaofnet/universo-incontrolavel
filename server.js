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
const APK_FILE = path.join(PUBLIC_DIR, 'downloads', 'universo-incontrolavel.apk');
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
    if (url.pathname === '/baixar') {
      if (!fs.existsSync(APK_FILE)) { res.writeHead(404); return res.end('APK ainda não publicado'); }
      res.writeHead(200, { 'Content-Type': MIME['.apk'],
        'Content-Disposition': 'attachment; filename="universo-incontrolavel.apk"',
        'Content-Length': fs.statSync(APK_FILE).size });
      return fs.createReadStream(APK_FILE).pipe(res);
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.join(PUBLIC_DIR, rel);
    if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      // rota do jogo (convite/sala) cai na página principal
      const index = path.join(PUBLIC_DIR, 'index.html');
      if (fs.existsSync(index)) {
        res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' });
        return fs.createReadStream(index).pipe(res);
      }
      res.writeHead(404); return res.end('não encontrado');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': path.extname(file) === '.html' ? 'no-cache' : 'public, max-age=86400' });
    fs.createReadStream(file).pipe(res);
  } catch (e) { res.writeHead(500); res.end('erro'); }
});
server.listen(PORT, () => console.log('Universo Incontrolável na porta ' + PORT));
