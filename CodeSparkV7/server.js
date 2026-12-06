// CodeSpark V6 server: static files + live quiz (Kahoot-style) + optional MySQL save.
// Plain Node.js, no framework. Run: node server.js   (PORT, TEACHER_PASSWORD, CS_MYSQL optional)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { modules, extras } = require('./questions');

let db = null;
if (process.env.CS_MYSQL === '1') {
  db = require('mysql2/promise').createPool({
    host: process.env.DB_HOST || '127.0.0.1', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'codespark'
  });
}

const PORT = process.env.PORT || 8080;
const PASSWORD = process.env.TEACHER_PASSWORD || 'codespark2026';
// When TEACHER_PASSWORD is set explicitly (e.g. on the internet) hosting a live game needs it.
const HOST_NEEDS_PASSWORD = !!process.env.TEACHER_PASSWORD;

const MAX_ROOMS = 300, MAX_PLAYERS = 150, ROOM_TTL = 4 * 3600 * 1000;
const rooms = new Map();        // legacy classroom rooms (hex code)
const liveRooms = new Map();    // live quiz rooms (6-digit PIN)
const createLog = new Map();    // ip -> [timestamps]

const token = () => crypto.randomBytes(16).toString('hex');
const send = (r, n, d) => { r.writeHead(n, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); r.end(JSON.stringify(d)); };
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };

// ---------- Live quiz ----------
function newPin() { for (;;) { const c = String(crypto.randomInt(100000, 1000000)); if (!liveRooms.has(c)) return c; } }

function sanitizeQuestions(list) {
  if (!Array.isArray(list) || !list.length || list.length > 60) return null;
  const out = [];
  for (const q of list) {
    if (!Array.isArray(q) || !Array.isArray(q[1]) || q[1].length < 2 || q[1].length > 4) return null;
    const text = clean(q[0], 300), opts = q[1].map(o => clean(o, 120));
    if (!text || opts.some(o => !o) || !Number.isInteger(q[2]) || q[2] < 0 || q[2] >= opts.length) return null;
    out.push([text, opts, q[2], clean(q[3], 400), clean(q[4], 600)]);
  }
  return out;
}

function finalizeQuestion(r) {
  r.phase = 'reveal';
  for (const p of r.players.values()) if (!p.ans.has(r.index)) { p.streak = 0; p.ans.set(r.index, { a: -1, ok: false, gain: 0, ms: 0 }); }
}

function tick(r) {
  if (r.phase !== 'question') return;
  const elapsed = Date.now() - r.qStart;
  const everyone = r.players.size > 0 && [...r.players.values()].every(p => p.ans.has(r.index));
  if (elapsed >= r.time * 1000 + 300 || everyone) finalizeQuestion(r);
}

function ranking(r) {
  return [...r.players.entries()].map(([id, p]) => ({ id, name: p.name, score: p.score, streak: p.streak }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).map((p, i) => ({ ...p, rank: i + 1 }));
}

function liveState(r, p, pid, host) {
  tick(r);
  const q = r.questions[r.index];
  const s = {
    code: r.code, phase: r.phase, index: r.index, total: r.questions.length, time: r.time,
    playerCount: r.players.size, host
  };
  if (r.phase === 'lobby') s.players = [...r.players.entries()].map(([id, x]) => host ? { id, name: x.name } : { name: x.name });
  if (r.phase === 'question' || r.phase === 'reveal') {
    s.timeLeft = r.phase === 'question' ? Math.max(0, r.time * 1000 - (Date.now() - r.qStart)) : 0;
    s.question = [q[0], q[1], q[4]];
    s.answeredCount = [...r.players.values()].filter(x => x.ans.has(r.index)).length;
  }
  if (r.phase === 'reveal') {
    const dist = q[1].map(() => 0);
    for (const x of r.players.values()) { const a = x.ans.get(r.index); if (a && a.a >= 0) dist[a.a]++; }
    s.reveal = { correct: q[2], explanation: q[3], dist };
    s.last = r.index >= r.questions.length - 1;
  }
  const rank = ranking(r);
  if (r.phase === 'reveal') s.board = rank.slice(0, host ? 10 : 5).map(({ name, score, rank, streak }) => ({ name, score, rank, streak }));
  if (r.phase === 'done') s.board = rank.map(({ name, score, rank }) => ({ name, score, rank }));
  if (p) {
    const a = p.ans.get(r.index), me = rank.find(x => x.id === pid);
    s.me = { name: p.name, score: p.score, streak: p.streak, rank: me ? me.rank : null, answered: !!a };
    if (r.phase === 'reveal' && a) Object.assign(s.me, { answer: a.a, ok: a.ok, gain: a.gain });
  }
  return s;
}

async function liveApi(action, b, req, res) {
  if (action === 'config') return send(res, 200, { needsPassword: HOST_NEEDS_PASSWORD });

  if (action === 'create') {
    if (HOST_NEEDS_PASSWORD && !same(b.password || '', PASSWORD)) return send(res, 403, { error: 'Kata laluan guru salah / Wrong teacher password' });
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '?';
    const now = Date.now(), log = (createLog.get(ip) || []).filter(t => now - t < 3600e3);
    if (log.length >= 30) return send(res, 429, { error: 'Terlalu banyak bilik dicipta. Cuba lagi nanti.' });
    if (liveRooms.size >= MAX_ROOMS) return send(res, 503, { error: 'Server penuh. Cuba lagi sebentar.' });
    const qs = sanitizeQuestions(b.questions);
    if (!qs) return send(res, 400, { error: 'Kuiz tidak sah (1-60 soalan, 2-4 pilihan, jawapan betul perlu dipilih).' });
    log.push(now); createLog.set(ip, log);
    const code = newPin(), key = token();
    liveRooms.set(code, {
      code, key, questions: qs, phase: 'lobby', index: -1, qStart: 0, players: new Map(),
      time: Math.max(5, Math.min(90, parseInt(b.time, 10) || 20)), title: clean(b.title, 80), created: now, active: now
    });
    return send(res, 200, { code, key });
  }

  const r = liveRooms.get(clean(b.code, 10));
  if (!r) return send(res, 404, { error: 'PIN tidak dijumpai / PIN not found' });
  r.active = Date.now();

  if (action === 'join') {
    if (r.phase === 'done') return send(res, 400, { error: 'Permainan sudah tamat / Game finished' });
    if (r.players.size >= MAX_PLAYERS) return send(res, 400, { error: 'Bilik penuh / Room full' });
    let name = clean(b.name, 20) || 'Coder', n = name, i = 2;
    const taken = x => [...r.players.values()].some(p => p.name.toLowerCase() === x.toLowerCase());
    while (taken(n)) n = name + ' ' + i++;
    const id = token();
    r.players.set(id, { name: n, score: 0, streak: 0, ans: new Map() });
    return send(res, 200, { code: r.code, id, name: n });
  }

  const host = typeof b.key === 'string' && same(b.key, r.key), p = r.players.get(b.id);
  if (!host && !p) return send(res, 403, { error: 'Sesi tidak sah / Invalid session' });

  if (action === 'state') return send(res, 200, liveState(r, p, b.id, host));

  if (action === 'answer' && p) {
    tick(r);
    if (r.phase !== 'question' || b.index !== r.index) return send(res, 400, { error: 'Masa tamat / Too late' });
    if (p.ans.has(r.index)) return send(res, 400, { error: 'Sudah menjawab / Already answered' });
    const q = r.questions[r.index], ms = Date.now() - r.qStart;
    if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= q[1].length) return send(res, 400, { error: 'Jawapan tidak sah' });
    if (ms > r.time * 1000 + 1500) return send(res, 400, { error: 'Masa tamat / Too late' });
    const ok = b.answer === q[2];
    let gain = 0;
    if (ok) {
      p.streak++;
      gain = Math.round(500 + 500 * (1 - Math.min(1, ms / (r.time * 1000)))) + Math.min(p.streak - 1, 5) * 50;
    } else p.streak = 0;
    p.score += gain;
    p.ans.set(r.index, { a: b.answer, ok, gain, ms });
    tick(r);
    return send(res, 200, { ok: true });
  }

  if (!host) return send(res, 403, { error: 'Hanya hos / Host only' });

  if (action === 'start') {
    if (r.phase !== 'lobby') return send(res, 400, { error: 'Sudah bermula' });
    if (!r.players.size) return send(res, 400, { error: 'Belum ada pemain / No players yet' });
    r.index = 0; r.phase = 'question'; r.qStart = Date.now();
    return send(res, 200, { ok: true });
  }
  if (action === 'reveal') { if (r.phase === 'question') finalizeQuestion(r); return send(res, 200, { ok: true }); }
  if (action === 'next') {
    tick(r);
    if (r.phase === 'question') finalizeQuestion(r);
    else if (r.phase === 'reveal') {
      if (r.index >= r.questions.length - 1) r.phase = 'done';
      else { r.index++; r.phase = 'question'; r.qStart = Date.now(); }
    }
    return send(res, 200, { ok: true });
  }
  if (action === 'kick') { r.players.delete(b.target); return send(res, 200, { ok: true }); }
  if (action === 'end') { liveRooms.delete(r.code); return send(res, 200, { ok: true }); }
  if (action === 'results') {
    const rank = ranking(r);
    return send(res, 200, {
      title: r.title,
      players: rank.map(x => { const pl = r.players.get(x.id); return { rank: x.rank, name: x.name, score: x.score, correct: [...pl.ans.values()].filter(a => a.ok).length, answers: r.questions.map((_, i) => { const a = pl.ans.get(i); return a ? (a.a < 0 ? '-' : a.ok ? 'O' : 'X') : '-'; }) }; }),
      questions: r.questions.map((q, i) => ({ q: q[0], correct: [...r.players.values()].filter(pl => pl.ans.get(i)?.ok).length }))
    });
  }
  return send(res, 404, { error: 'Unknown action' });
}

setInterval(() => {
  const now = Date.now();
  for (const [k, r] of liveRooms) if (now - r.active > ROOM_TTL) liveRooms.delete(k);
  for (const [k, r] of rooms) if (r.created && now - r.created > ROOM_TTL * 3) rooms.delete(k);
  for (const [k, v] of createLog) if (!v.some(t => now - t < 3600e3)) createLog.delete(k);
}, 600e3).unref();

// ---------- Static files ----------
const ROOT_FILES = ['index.html', 'style.css', 'v6.css', 'app.js', 'upgrade.js', 'navigation.js', 'adventure.js',
  'questions.js', 'posters.js', 'v6.js', 'story.js', 'studio.js', 'live.js'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  try {
    if (u.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }

    if (u.pathname.startsWith('/api/')) {
      let b = {};
      if (req.method === 'POST') {
        let s = '';
        for await (const c of req) { s += c; if (s.length > 2000000) throw Error('Request too large'); }
        b = JSON.parse(s || '{}');
      }
      if (u.pathname === '/api/save') {
        if (!db) return send(res, 503, { error: 'MySQL disabled' });
        if (!/^[a-f0-9]{64}$/.test(b.id || '') || !b.data || typeof b.data !== 'object') return send(res, 400, { error: 'Invalid save' });
        await db.execute('INSERT INTO player_saves(id,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)', [b.id, JSON.stringify(b.data)]);
        return send(res, 200, { ok: true });
      }
      if (u.pathname.startsWith('/api/live/')) return await liveApi(u.pathname.split('/').pop(), b, req, res);

      // ----- legacy classroom room (kept for compatibility) -----
      if (u.pathname === '/api/create' && req.method === 'POST') {
        if (!same(b.password || '', PASSWORD)) return send(res, 403, { error: 'Teacher password incorrect' });
        let code; do { code = crypto.randomBytes(3).toString('hex').toUpperCase(); } while (rooms.has(code));
        const key = token(); rooms.set(code, { key, players: new Map(), created: Date.now() });
        return send(res, 200, { code, key });
      }
      const room = rooms.get(String(b.code || u.searchParams.get('code') || '').toUpperCase());
      if (!room) return send(res, 404, { error: 'Room tidak dijumpai' });
      if (u.pathname === '/api/join' && req.method === 'POST') {
        const id = token(); room.players.set(id, { name: clean(b.name, 30) || 'Coder', xp: 0, attempts: [] });
        return send(res, 200, { id });
      }
      if (u.pathname === '/api/submit' && req.method === 'POST') {
        const p = room.players.get(b.id); if (!p) return send(res, 403, { error: 'Invalid player' });
        const a = b.attempt;
        if (!a || !Number.isInteger(a.score) || !Number.isInteger(a.total) || a.total < 1 || a.total > 40 || a.score < 0 || a.score > a.total) return send(res, 400, { error: 'Invalid score' });
        const m = modules.findIndex(x => x.id === a.module);
        const qs = a.module === 'boss' ? modules.map(x => x.questions[1]) : m >= 0 ? [...modules[m].questions, extras[m]] : [];
        if (!qs.length || !Array.isArray(b.responses) || b.responses.length !== qs.length) return send(res, 400, { error: 'Invalid answers' });
        a.total = qs.length;
        a.score = qs.filter((q, i) => q[5] === 'text' ? String(b.responses[i]).trim() === q[1][0] : q[5] === 'order' ? b.responses[i] === q[1].map((_, j) => j).join(',') : b.responses[i] === q[2]).length;
        p.attempts.push({ module: String(a.module).slice(0, 60), score: a.score, total: a.total, assisted: !!a.assisted });
        p.xp += Math.max(0, Math.min(5000, Number(b.xp) || 0));
        return send(res, 200, { ok: true });
      }
      if (u.pathname === '/api/board') {
        const teacher = u.searchParams.get('key') === room.key;
        return send(res, 200, { players: [...room.players.values()].map(p => ({ name: p.name, xp: p.xp, completed: p.attempts.length, academic: p.attempts.length ? Math.round(100 * p.attempts.reduce((s, a) => s + a.score, 0) / p.attempts.reduce((s, a) => s + a.total, 0)) : 0, ...(teacher ? { attempts: p.attempts } : {}) })).sort((a, b) => b.academic - a.academic) });
      }
      return send(res, 404, { error: 'Unknown endpoint' });
    }

    // static
    let file = null;
    if (u.pathname === '/') file = 'index.html';
    else {
      let rel = ''; try { rel = decodeURIComponent(u.pathname).replace(/^\/+/, ''); } catch {}
      if (ROOT_FILES.includes(rel)) file = rel;
      else if (/^assets\/[A-Za-z0-9_.\/-]+$/.test(rel) && !rel.includes('..') && !rel.startsWith('assets/references/') && /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(rel)) file = rel;
    }
    if (!file || !fs.existsSync(path.join(__dirname, file))) { res.writeHead(404); return res.end(); }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff',
      'Cache-Control': /\.(html|js|css)$/.test(ext) ? 'no-cache' : 'public, max-age=3600'
    });
    res.end(fs.readFileSync(path.join(__dirname, file)));
  } catch (e) { send(res, 400, { error: e.message }); }
}).listen(PORT, '0.0.0.0', () => console.log('CodeSpark: http://localhost:' + PORT + ' | MySQL: ' + (db ? 'ON' : 'OFF') + ' | Teacher password: ' + (process.env.TEACHER_PASSWORD ? '(from environment, required to host)' : 'codespark2026 (default, hosting is open)')));
