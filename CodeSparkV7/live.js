// Live quiz V6 (Kahoot-style): host page, lobby, timed questions, reveal, podium. Uses `live` from upgrade.js.
const _showLive = show;
show = function (s) { window.liveActive = false; _showLive(s); };

let liveS = null, liveSig = '', liveDeadline = 0, liveRaf = 0, hostCfg = { needsPassword: false };
const SHAPE_C = ['#e21b3c', '#1368ce', '#d89e00', '#26890c'];
const codeHtml = t => !t || t === '___' ? '' : isScratch(t) ? codeView(t) : /^\s*</.test(t) ? htmlView(t) : `<pre class="code-view">${esc(t)}</pre>`;
const saveLiveSession = () => { try { sessionStorage.setItem('cs-live', JSON.stringify(live)); } catch {} };
const clearLiveSession = () => { try { sessionStorage.removeItem('cs-live'); } catch {} };

/* ----- quiz sources ----- */
function quizSources() {
  const g = [{ label: '🧩 Training — Scratch / HTML', items: modules.map((m, i) => ({ v: 'm' + i, t: m.sp + ' ' + m.title })).concat([{ v: 'mix', t: tr('🎲 Campuran 12 soalan rawak', '🎲 Mixed: 12 random questions') }]) },
    { label: '💎 Story', items: storyBank.map((_, i) => ({ v: 's' + i, t: (i + 1) + '. ' + storyMeta[i].n })).concat([{ v: 'sboss', t: '👑 Raja Bug (boss)' }]) }];
  if ((d.custom || []).length) g.push({ label: '🛠 ' + tr('Kuiz saya', 'My quizzes'), items: d.custom.map((q, i) => ({ v: 'c' + i, t: q.title + ' (' + q.questions.length + ')' })) });
  return g;
}
function quizFor(v) {
  const mcq = l => l.filter(x => !x[5] || x[5] === 'mcq');
  if (v === 'mix') { const all = modules.flatMap((m, i) => mcq([...m.questions, extras[i]])); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return { title: tr('Campuran', 'Mixed'), qs: all.slice(0, 12) }; }
  if (v === 'sboss') return { title: 'Raja Bug', qs: mcq(storyBoss) };
  if (v[0] === 'm') return { title: modules[+v.slice(1)].title, qs: mcq([...modules[+v.slice(1)].questions, extras[+v.slice(1)]]) };
  if (v[0] === 's') return { title: storyMeta[+v.slice(1)].n, qs: mcq(storyBank[+v.slice(1)]) };
  const c = d.custom[+v.slice(1)]; return { title: c.title, qs: c.questions };
}
function hostPreview() { const v = document.querySelector('#quizSelect')?.value, el = document.querySelector('#hostPrev'); if (!v || !el) return; try { const q = quizFor(v); el.innerHTML = `<b>${q.qs.length}</b> ${tr('soalan', 'questions')}${q.qs[0] ? ' · ' + tr('cth.', 'e.g.') + ' “' + esc(q.qs[0][0].slice(0, 70)) + '”' : ''}`; } catch {} }

async function hostPage(pre) {
  try { hostCfg = await api('live/config'); } catch { hostCfg = { needsPassword: false }; }
  show(`<section class="panel host6"><h1>🎮 ${tr('Hos Kuiz', 'Host a Quiz')}</h1>
  <ol class="steps"><li>${tr('Pilih kuiz', 'Pick a quiz')}</li><li>${tr('Cipta PIN', 'Create the PIN')}</li><li>${tr('Pelajar sertai di telefon/komputer', 'Students join on phone/computer')}</li><li>${tr('Tekan Mula', 'Press Start')}</li></ol>
  <label class="block">${tr('Kuiz', 'Quiz')}<select id="quizSelect" onchange="hostPreview()">${quizSources().map(g => `<optgroup label="${esc(g.label)}">${g.items.map(it => `<option value="${it.v}" ${pre === it.v ? 'selected' : ''}>${esc(it.t)}</option>`).join('')}</optgroup>`).join('')}</select></label><p class="small" id="hostPrev"></p>
  <label class="block">${tr('Masa setiap soalan', 'Time per question')}<select id="qTime"><option value="10">10 s</option><option value="15">15 s</option><option value="20" selected>20 s</option><option value="30">30 s</option><option value="45">45 s</option><option value="60">60 s</option></select></label>
  ${hostCfg.needsPassword ? `<label class="block">${tr('Kata laluan guru', 'Teacher password')}<input id="hostPw" type="password" autocomplete="off"></label>` : ''}
  <div class="row"><button class="gold" onclick="hostLive()">${tr('Cipta PIN', 'Create PIN')}</button><button onclick="studio()">🛠 ${tr('Cipta kuiz sendiri', 'Make your own quiz')}</button><button class="ghost" onclick="home()">${tr('Laman utama', 'Home')}</button></div><p id="err" class="err"></p></section>`);
  if (pre && document.querySelector('#quizSelect')) document.querySelector('#quizSelect').value = pre; hostPreview();
}
async function hostLive() {
  try {
    const v = document.querySelector('#quizSelect').value, q = quizFor(v);
    const r = await api('live/create', { questions: q.qs, time: +document.querySelector('#qTime').value, title: q.title, password: document.querySelector('#hostPw')?.value || '' });
    live = { code: r.code, key: r.key, host: true, title: q.title }; saveLiveSession(); liveShell();
  } catch (e) { document.querySelector('#err').textContent = e.message; }
}
async function joinRoom() {
  try {
    const code = document.querySelector('#code').value.trim(), name = document.querySelector('#name').value.trim();
    if (!/^\d{6}$/.test(code)) throw Error(tr('PIN mesti 6 digit.', 'PIN must be 6 digits.'));
    if (!name) throw Error(tr('Masukkan nama samaran.', 'Enter a nickname.'));
    const r = await api('live/join', { code, name });
    live = { code: r.code, id: r.id, name: r.name }; if (!d.nickname) { d.nickname = r.name; save(); } saveLiveSession(); liveShell();
  } catch (e) { const el = document.querySelector('#err'); if (el) el.textContent = e.message; }
}
function resumeLive() { try { live = JSON.parse(sessionStorage.getItem('cs-live')); liveShell(); } catch { clearLiveSession(); } }

/* ----- shell + polling ----- */
function liveShell() {
  show('<section class="live6" id="liveRoot"><p class="center">…</p></section>'); window.liveActive = true; liveS = null; liveSig = '';
  poll = setInterval(refreshLive, 1000); refreshLive(); cancelAnimationFrame(liveRaf); liveRaf = requestAnimationFrame(liveFrame);
}
function liveFrame() {
  const bar = document.querySelector('#tbar'), num = document.querySelector('#tnum');
  if (!document.querySelector('#liveRoot')) return;
  if (bar && liveS && liveS.phase === 'question') { const left = Math.max(0, liveDeadline - performance.now()); bar.style.width = (100 * left / (liveS.time * 1000)) + '%'; if (num) num.textContent = Math.ceil(left / 1000); bar.classList.toggle('low', left < 5000); }
  liveRaf = requestAnimationFrame(liveFrame);
}
async function refreshLive() {
  if (!window.liveActive) return;
  try {
    const s = await api('live/state', live); liveS = s; if (s.phase === 'question') liveDeadline = performance.now() + s.timeLeft;
    const sig = [s.phase, s.index, s.me?.answered, s.phase === 'lobby' ? (s.players || []).map(p => p.name).join() : '', s.phase === 'done' ? 1 : 0].join('|');
    if (sig !== liveSig) { liveSig = sig; renderLiveNow(); }
    else { const a = document.querySelector('#ansCount'); if (a) a.textContent = s.answeredCount + '/' + s.playerCount; }
  } catch (e) {
    const root = document.querySelector('#liveRoot'); if (!root) return;
    if (/tidak dijumpai|not found|tidak sah|Invalid session/i.test(e.message)) { clearInterval(poll); clearLiveSession(); root.innerHTML = `<div class="live-end"><h1>${tr('Bilik sudah ditutup', 'Room closed')}</h1><p>${tr('Permainan tamat atau pelayan dimulakan semula.', 'The game ended or the server restarted.')}</p><button class="gold" onclick="home()">${tr('Laman utama', 'Home')}</button></div>`; }
  }
}
function renderLiveNow(force) {
  const root = document.querySelector('#liveRoot'), s = liveS; if (!root || !s) return;
  root.innerHTML = live.host ? hostView(s) : playerView(s);
  if (s.phase === 'reveal' && !live.host && s.me) { sound(!!s.me.ok); if (s.me.ok) confetti(); }
}
const opt = (s, j, extra = '') => `<div class="lopt s${j} ${extra}"><span class="shape">${SHAPES[j]}</span><span class="otxt">${esc(s.question[1][j])}</span></div>`;
function qBlock(s) { return `<div class="qbox"><div class="qmeta">${tr('Soalan', 'Question')} ${s.index + 1}/${s.total}</div><h2>${esc(s.question[0])}</h2>${codeHtml(s.question[2])}</div>`; }
function timerBar(s) { return s.phase === 'question' ? `<div class="tline"><div class="tbar" id="tbar"></div><span id="tnum">${Math.ceil(s.timeLeft / 1000)}</span></div>` : ''; }
function boardHtml(list, me) { return `<ol class="lboard">${list.map(p => `<li class="${me && p.name === me ? 'me' : ''}"><span class="rk">${p.rank}</span><span class="nm">${esc(p.name)}</span>${p.streak > 1 ? `<span class="st">🔥${p.streak}</span>` : ''}<b>${p.score}</b></li>`).join('')}</ol>`; }
const joinUrl = () => location.origin + '/?pin=' + live.code;

function hostView(s) {
  if (s.phase === 'lobby') return `<div class="lobby"><p class="small">${tr('Pergi ke', 'Go to')} <b>${esc(location.host)}</b> ${tr('dan masukkan PIN', 'and enter the PIN')}</p><div class="pin-big">${esc(s.code)}</div><p class="small">${tr('atau buka pautan', 'or open the link')}: <a href="${esc(joinUrl())}" target="_blank">${esc(joinUrl())}</a> <button class="ghost sm" onclick="navigator.clipboard?.writeText('${esc(joinUrl())}').then(()=>toast('${tr('Pautan disalin ✓', 'Link copied ✓')}'))">${tr('Salin pautan', 'Copy link')}</button></p>
  <h2>👥 ${s.players.length} ${tr('pemain', 'players')}</h2><div class="chips">${s.players.map(p => `<span class="chip">${esc(p.name)} <button class="x" onclick="liveKick('${p.id}')" title="Kick">✕</button></span>`).join('') || `<span class="small">${tr('Menunggu pemain...', 'Waiting for players...')}</span>`}</div>
  <div class="row"><button class="gold big" ${s.players.length ? '' : 'disabled'} onclick="liveDo('start')">▶ ${tr('Mula', 'Start')}</button><button class="ghost" onclick="liveEnd()">${tr('Batal bilik', 'Cancel room')}</button></div></div>`;
  if (s.phase === 'question') return `${timerBar(s)}<div class="hostbar"><span>PIN <b>${esc(s.code)}</b></span><span>✋ <b id="ansCount">${s.answeredCount}/${s.playerCount}</b> ${tr('telah menjawab', 'answered')}</span><button class="ghost sm" onclick="liveDo('reveal')">${tr('Tunjuk jawapan', 'Show answer')} ⏭</button></div>${qBlock(s)}<div class="lgrid">${s.question[1].map((_, j) => opt(s, j)).join('')}</div>`;
  if (s.phase === 'reveal') { const r = s.reveal, mx = Math.max(1, ...r.dist); return `<div class="hostbar"><span>PIN <b>${esc(s.code)}</b></span><span>${s.answeredCount}/${s.playerCount} ${tr('menjawab', 'answered')}</span></div>${qBlock(s)}<div class="lgrid reveal">${s.question[1].map((_, j) => `<div class="lopt s${j} ${j === r.correct ? 'right' : 'wrong'}"><span class="shape">${SHAPES[j]}</span><span class="otxt">${esc(s.question[1][j])}${j === r.correct ? ' ✓' : ''}</span><span class="dist"><i style="height:${100 * r.dist[j] / mx}%"></i><b>${r.dist[j]}</b></span></div>`).join('')}</div>${r.explanation ? `<div class="feedback"><p>${esc(r.explanation)}</p></div>` : ''}<h3>🏆 ${tr('Papan markah', 'Leaderboard')}</h3>${boardHtml(s.board)}<div class="row"><button class="gold big" onclick="liveDo('next')">${s.last ? tr('Keputusan akhir 🏁', 'Final results 🏁') : tr('Soalan seterusnya →', 'Next question →')}</button></div>`; }
  return doneView(s, true);
}
function doneView(s, host) {
  const top = s.board.slice(0, 3), me = s.me;
  const pod = [1, 0, 2].map(k => top[k] ? `<div class="pod p${k + 1}"><span class="medal">${['🥇', '🥈', '🥉'][k]}</span><b>${esc(top[k].name)}</b><span>${top[k].score}</span><div class="block"></div></div>` : '').join('');
  return `<div class="done"><h1>🏁 ${tr('Keputusan akhir', 'Final results')}</h1><div class="podium">${pod}</div>${me && !host ? `<p class="mine">${tr('Anda tempat', 'You placed')} <b>#${me.rank}</b> · ${me.score} ${tr('mata', 'pts')}</p>` : ''}${boardHtml(s.board, me?.name)}<div class="row">${host ? `<button onclick="liveCsv()">⬇ CSV</button><button class="gold" onclick="liveEnd(true)">${tr('Tamat & padam bilik', 'Finish & close room')}</button>` : `<button class="gold" onclick="liveLeave()">${tr('Laman utama', 'Home')}</button>`}</div></div>`;
}
function playerView(s) {
  const me = s.me || {};
  if (s.phase === 'lobby') return `<div class="center lobbyp"><div class="big-av xl">${d.avatar}</div><h1>${tr('Anda sudah masuk!', "You're in!")}</h1><p class="nick">${esc(me.name)}</p><p>${tr('Lihat skrin guru. Permainan akan bermula sebentar lagi.', 'Look at the teacher screen. The game starts soon.')}</p><p class="small">${s.playerCount} ${tr('pemain dalam bilik', 'players in the room')} · PIN ${esc(s.code)}</p><button class="ghost sm" onclick="liveLeave()">${tr('Keluar', 'Leave')}</button></div>`;
  if (s.phase === 'question') return `${timerBar(s)}${qBlock(s)}${me.answered ? `<div class="center wait"><div class="spin">⏳</div><h2>${tr('Jawapan dihantar', 'Answer sent')}</h2><p>${tr('Tunggu pemain lain…', 'Waiting for the others…')}</p></div>` : `<div class="lgrid play">${s.question[1].map((_, j) => `<button class="lopt s${j}" onclick="liveAnswer(${s.index},${j})"><span class="shape">${SHAPES[j]}</span><span class="otxt">${esc(s.question[1][j])}</span></button>`).join('')}</div>`}`;
  if (s.phase === 'reveal') { const r = s.reveal; return `<div class="center result ${me.ok ? 'ok' : 'no'}"><div class="verdict">${me.answer < 0 || me.answer == null ? '⏰' : me.ok ? '✓' : '✗'}</div><h1>${me.answer < 0 || me.answer == null ? tr('Masa tamat!', "Time's up!") : me.ok ? tr('Betul!', 'Correct!') : tr('Salah', 'Incorrect')}</h1>${me.ok ? `<p class="gain">+${me.gain}</p>` : ''}${me.streak > 1 ? `<p>🔥 ${tr('Streak', 'Streak')} ${me.streak}</p>` : ''}<p>${tr('Jawapan betul', 'Correct answer')}: <b>${SHAPES[r.correct]} ${esc(s.question[1][r.correct])}</b></p>${r.explanation ? `<p class="expl">${esc(r.explanation)}</p>` : ''}<p class="mine">#${me.rank} · ${me.score} ${tr('mata', 'pts')}</p>${boardHtml(s.board, me.name)}</div>`; }
  return doneView(s, false);
}

/* ----- actions ----- */
async function liveDo(a) { try { await api('live/' + a, live); } catch (e) { toast(e.message); } refreshLive(); }
async function liveKick(id) { try { await api('live/kick', { ...live, target: id }); } catch (e) { toast(e.message); } refreshLive(); }
async function liveAnswer(index, answer) {
  if (liveS?.me) liveS.me.answered = true; liveSig = ''; // optimistic
  const root = document.querySelector('#liveRoot'); if (root) root.innerHTML = `${timerBar(liveS)}${qBlock(liveS)}<div class="center wait"><div class="spin">⏳</div><h2>${tr('Jawapan dihantar', 'Answer sent')}</h2></div>`;
  try { await api('live/answer', { ...live, index, answer }); } catch (e) { toast(e.message); } refreshLive();
}
async function liveEnd(finished) { if (!finished && !confirm(tr('Batalkan bilik ini?', 'Cancel this room?'))) return; try { await api('live/end', live); } catch {} clearLiveSession(); hostPage(); }
function liveLeave() { clearLiveSession(); home(); }
async function liveCsv() {
  try {
    const r = await api('live/results', live), n = r.questions.length, q = v => '"' + String(v).replace(/^[=+@\-]/, "'$&").replaceAll('"', '""') + '"';
    const rows = [['Rank', 'Name', 'Score', 'Correct', ...r.questions.map((_, i) => 'Q' + (i + 1))], ...r.players.map(p => [p.rank, p.name, p.score, p.correct + '/' + n, ...p.answers]), [], ['', 'Question', 'Correct count'], ...r.questions.map((x, i) => ['Q' + (i + 1), x.q, x.correct])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(x => x.map(q).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'codespark-' + live.code + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (e) { toast(e.message); }
}
