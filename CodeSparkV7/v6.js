// CodeSpark V6: Scratch block view, topic-labelled Training World, Settings / Language / Profile.
const AVATARS = ['🤖', '🦊', '🐱', '🐲', '🦄', '👾'];
let profileNext = null;

/* ---------- Scratch block renderer ---------- */
const sP = x => `<span class="pill">${esc(x)}</span>`, sV = x => `<span class="pill var">${esc(x)}</span>`, sC = x => `<span class="pill cond">${esc(x)}</span>`;
function isScratch(t) { return !/^\s*</.test(t) && t.split('\n').some(l => /^\s*(apabila|set\s|ubah\s|katakan|bergerak|ulangkan|jika|sentiasa|forever|repeat|___|#)/.test(l)); }
function blockInfo(t) {
  let m;
  if (/^apabila bendera hijau diklik/.test(t)) return ['hat', '<span class="flag">🏁</span> apabila bendera hijau diklik'];
  if (m = t.match(/^set\s+(\S+)\s+kepada\s+(.+)$/)) return ['var', `set ${sV(m[1])} kepada ${sP(m[2])}`];
  if (m = t.match(/^ubah\s+(\S+)\s+sebanyak\s+(.+)$/)) return ['var', `ubah ${sV(m[1])} sebanyak ${sP(m[2])}`];
  if (m = t.match(/^katakan\s+(.+)$/)) return ['look', `katakan ${sP(m[1])}`];
  if (m = t.match(/^bergerak\s+(\S+)\s+langkah$/)) return ['motion', `bergerak ${sP(m[1])} langkah`];
  if (m = t.match(/^ulangkan\s+(\S+)\s+kali$/)) return ['ctrl', `ulangkan ${sP(m[1])} kali`];
  if (m = t.match(/^jika tidak,\s*jika\s+(.+)\s+maka$/)) return ['ctrl', `jika tidak, jika ${sC(m[1])} maka`];
  if (m = t.match(/^jika\s+(.+)\s+maka$/)) return ['ctrl', `jika ${sC(m[1])} maka`];
  if (/^jika tidak$/.test(t)) return ['ctrl', 'jika tidak'];
  if (/^(sentiasa|forever)$/.test(t)) return ['ctrl', esc(t)];
  if (/^(ulang sehingga|repeat until)/.test(t)) return ['ctrl', esc(t)];
  if (t === '___') return ['other', '<span class="pill slot">&nbsp;&nbsp;&nbsp;&nbsp;</span>'];
  return ['other', esc(t)];
}
function parseBlocks(text) {
  const root = { kids: [] }, stack = [{ lvl: -1, node: root }];
  for (const raw of text.replace(/\t/g, '  ').split('\n')) {
    if (!raw.trim()) continue;
    const lvl = Math.floor((raw.length - raw.trimStart().length) / 2);
    let body = raw.trim(), comment = '';
    if (body.startsWith('#')) { comment = body.slice(1).trim(); body = ''; }
    else { const k = body.search(/\s+#\s/); if (k > 0) { comment = body.slice(k).replace(/^\s*#\s*/, ''); body = body.slice(0, k).trim(); } }
    while (stack.length > 1 && stack.at(-1).lvl >= lvl) stack.pop();
    const parent = stack.at(-1).node;
    if (!body) { parent.kids.push({ comment, kids: [], note: true }); continue; }
    const prev = parent.kids.at(-1);
    if (/^jika tidak/.test(body) && prev && prev.parts) { const part = { text: body, kids: [] }; prev.parts.push(part); stack.push({ lvl, node: part }); continue; }
    const node = { text: body, comment, kids: [] }; node.parts = [node];
    parent.kids.push(node); stack.push({ lvl, node });
  }
  return root.kids;
}
function renderNodes(list) {
  return list.map(n => {
    if (n.note) return `<div class="sb-note"># ${esc(n.comment)}</div>`;
    const [cls] = blockInfo(n.text), cText = n.comment ? `<em class="sb-cm"># ${esc(n.comment)}</em>` : '';
    const cBlock = (cls === 'ctrl' && /^(ulangkan|jika|sentiasa|forever|ulang sehingga|repeat)/.test(n.text)) || (n.text === '___' && n.kids.length);
    if (!cBlock) return `<div class="sb ${cls}">${blockInfo(n.text)[1]}${cText}</div>` + renderNodes(n.kids);
    return `<div class="sb-c ctrl">${n.parts.map((p, i) => `<div class="sb ctrl head">${blockInfo(p.text)[1]}${i === 0 ? cText : ''}</div><div class="sb-in">${renderNodes(p.kids)}</div>`).join('')}<div class="sb-foot"></div></div>`;
  }).join('');
}
function codeView(text) { return `<div class="code-view scratch" data-label="Scratch">${renderNodes(parseBlocks(String(text)))}</div>`; }
function htmlView(text) {
  let h = esc(text).replace(/(&lt;\/?)([a-zA-Z0-9]+)/g, '$1<b class="t">$2</b>').replace(/([a-zA-Z-]+)=(&quot;.*?&quot;)/g, '<i class="a">$1</i>=<em class="v">$2</em>');
  return `<pre class="code-view html-code" data-label="HTML">${h}</pre>`;
}
function upgradePre() {
  document.querySelectorAll('#app pre').forEach(pre => {
    if (pre.classList.contains('html-code')) return;
    const t = pre.textContent, wrap = document.createElement('div');
    if (isScratch(t)) wrap.innerHTML = codeView(t);
    else if (/^\s*</.test(t)) wrap.innerHTML = htmlView(t);
    else return;
    pre.replaceWith(wrap.firstElementChild);
  });
}

/* ---------- UI language (UI only; question bank stays Bahasa Melayu) ---------- */
const I18N = [
  ['← Keluar', '← Exit'], ['Teruskan →', 'Continue →'], ['Semak susunan', 'Check order'], ['Semak jawapan', 'Review answers'], ['Semak', 'Check'],
  ['Mula latihan →', 'Start practice →'], ['Misi selesai!', 'Mission complete!'], ['Misi seterusnya', 'Next mission'], ['Ulang', 'Retry'], ['Peta', 'Map'],
  ['Cubaan dengan bantuan power-up.', 'Attempt used a power-up.'], ['Cubaan tanpa bantuan jawapan.', 'Attempt without answer help.'], ['betul', 'correct'], ['Jawapan: ', 'Answer: '],
  ['Keep going! Cuba lagi nanti.', 'Keep going! Try again later.'], ['Pencapaian', 'Achievements'], ['Penguasaan topik', 'Topic mastery'], ['Misi harian', 'Daily mission'],
  ['✓ Selesai satu misi hari ini', '✓ Completed a mission today'], ['Selesaikan satu misi hari ini', 'Complete one mission today'], ['Lencana', 'Badges'], ['Belum ada', 'None yet'],
  ['Rekod cubaan', 'Attempt log'], ['Kedai avatar', 'Avatar shop'], ['Pilih', 'Select'], ['Beli · ', 'Buy · '], ['Masa: ', 'Time: '],
  ['Bug Lab', 'Bug Lab'], ['soalan untuk ulang kaji', 'questions to review'], ['Cuba lagi. ', 'Try again. '], ['Jawapan kod', 'Code answer'], ['Taip kod', 'Type the code'],
  ['Pilih topik untuk penerangan daripada bank nota. Bukan AI generatif.', 'Pick a topic to read its notes. This is not generative AI.'], ['Nota Kod Arahan · ASK Tingkatan 1', 'Code Instructions notes · ASK Form 1'],
  ['15 nota Bab 4 · ASK Tingkatan 1', '15 Chapter 4 notes · ASK Form 1'], ['Back to Training', 'Kembali ke Training'], ['Keluar', 'Exit']
];
function translateDom() {
  const en = d.lang === 'en', skip = 'pre,.code-view,.options,.feedback,textarea,.noTr,#hint,#explain';
  const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT);
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; if (!t.trim() || t.length > 90 || n.parentElement.closest(skip)) continue;
    let o = t; for (const [ms, e] of I18N) { const from = en ? ms : e, to = en ? e : ms; if (from !== to && o.includes(from)) o = o.split(from).join(to); }
    if (o !== t) n.nodeValue = o;
  }
  document.querySelectorAll('#app [placeholder]').forEach(el => { const p = el.getAttribute('placeholder'); for (const [ms, e] of I18N) if (p === (en ? ms : e)) el.setAttribute('placeholder', en ? e : ms); });
}
const _show6 = show;
show = function (s) { _show6(s); upgradePre(); translateDom(); };

function toast(msg) { let t = document.querySelector('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
function applyPrefs() {
  document.body.classList.toggle('big', !!d.big); document.documentElement.lang = d.lang === 'en' ? 'en' : 'ms';
  const lb = document.querySelector('#langBtn'); if (lb) lb.textContent = d.lang === 'en' ? 'EN | bm' : 'BM | en';
  const pb = document.querySelector('#profBtn'); if (pb) pb.textContent = (d.avatar || '🤖') + ' ' + (d.nickname || tr('Profil', 'Profile'));
  const st = document.querySelector('#settingsBtn'); if (st) st.setAttribute('aria-label', tr('Tetapan', 'Settings'));
}
const _save6 = save; save = function () { _save6(); applyPrefs(); };

/* ---------- Home (labels follow the language) ---------- */
function home() {
  clearInterval(clock); run = null; d.liveMode = false; window.liveActive = false;
  const islands = [['Training World', 'training', 'training-island', tr('Belajar Scratch & HTML', 'Learn Scratch & HTML')], ['Knowledge Library', 'library', 'library-island', tr('Nota & Ask Sparky', 'Notes & Ask Sparky')], ['Story Adventure', 'story', 'story-island', tr('6 kristal + Raja Bug', '6 crystals + Bug King')], ['My Progress', 'progress', 'progress-island', tr('Bug Lab & Kedai', 'Bug Lab & Shop')]];
  show(`<section class="adventure-home"><div class="map-title"><h1>Code<span>Spark</span></h1><p>${tr('Jelajahi dunia kod!', 'Explore the world of code!')}</p></div><div class="island-map"><img class="map-scene" src="assets/approved-map.webp" alt="Illustrated floating island adventure map">${islands.map(([n, f, c, sub]) => `<button class="island-hotspot ${c}" onclick="${f === 'library' ? 'library()' : `enter('${f}')`}"><span class="island-sign"><strong>${n}</strong><small>${sub}</small></span></button>`).join('')}</div><div class="together-dock"><strong>${tr('MAIN BERSAMA', 'PLAY TOGETHER')}</strong><button onclick="joinPage()">${tr('Sertai Kuiz', 'Join a Quiz')} <small>${tr('Masukkan PIN', 'Enter a PIN')}</small></button><button onclick="hostPage()">${tr('Hos Kuiz', 'Host a Quiz')} <small>${tr('Cipta & mulakan', 'Create & start')}</small></button></div></section>`);
}
function worldMap() { home(); }
function enter(fn) { if (!d.nickname) { profileNext = fn; profilePage(); } else window[fn](); }

/* ---------- Training World with visible topics ---------- */
function unlocked(i) { return i === 0 || i === 5 || passed(modules[i - 1]); }
function topicOf(i) { return i < 5 ? 'scratch' : 'html'; }
function moduleStars(m) { const r = (d.best[m.id] || 0) / (m.questions.length + 1); return r >= .9 ? 3 : r >= .8 ? 2 : r >= .6 ? 1 : 0; }
function training() {
  clearInterval(clock); run = null;
  const card = i => { const m = modules[i], pct = Math.round(100 * (d.best[m.id] || 0) / (m.questions.length + 1)), ok = unlocked(i), t = topicOf(i), st = moduleStars(m);
    return `<button class="mission ${t}" ${ok ? '' : 'disabled'} onclick="learn(${i})"><span class="badge ${t}">${t === 'scratch' ? '🧩 Scratch' : '🌐 HTML'} · ${m.sp}</span><img src="assets/${['book', 'castle', 'library', 'trophy'][i % 4]}.svg" alt=""><strong>${i + 1}. ${esc(m.title)}</strong><small class="desc">${esc(m.desc)}</small><span class="mbar"><i style="width:${ok ? pct : 0}%"></i></span><small>${ok ? '<span class="stars">' + '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i>' + '</span> ' + pct + '%' : '🔒 ' + tr('Terkunci', 'Locked')}</small></button>`; };
  const done = modules.filter(passed).length;
  show(`<section class="panel training6"><h1>Training World</h1><p>${done}/${modules.length} ${tr('misi lulus', 'missions passed')} · ${tr('Lulus 60% untuk membuka misi berikutnya.', 'Score 60% to unlock the next mission.')}</p>
  <div class="legend"><div><b>🧩 Scratch</b> — ${tr('Bahagian 4.1: 5 subtopik (4.1.1–4.1.5) — pemboleh ubah, pilihan, ulangan, pembangunan atur cara, ralat.', 'Section 4.1: 5 subtopics (4.1.1–4.1.5) — variables, choices, loops, program development, errors.')}</div>${codeView('apabila bendera hijau diklik\nset markah kepada 75\njika markah > 49 maka\n  katakan "Lulus!"')}</div>
  <h2 class="sec scratch">🧩 ${tr('Bahagian 4.1 — Kod Arahan dengan Scratch', 'Section 4.1 — Code Instructions with Scratch')}</h2><div class="mission-grid6">${[0, 1, 2, 3, 4].map(card).join('')}</div>
  <h2 class="sec html">🌐 ${tr('Bahagian 4.2 — Kod Arahan HTML (4.2.1–4.2.10)', 'Section 4.2 — HTML Code Instructions (4.2.1–4.2.10)')}</h2><div class="mission-grid6">${[5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(card).join('')}</div>
  <div class="row"><button class="gold" onclick="story()">⚔ Story Adventure</button><button onclick="library()">📚 ${tr('Nota & poster', 'Notes & posters')}</button><button class="ghost" onclick="bugLab()">🐞 Bug Lab</button></div></section>`);
}
function learn(i) {
  if (!unlocked(i)) return alert(tr('Lulus misi sebelumnya dengan 60% dahulu.', 'Pass the previous mission with 60% first.'));
  const m = modules[i], t = topicOf(i), posterMap = [i];
  show(`<section class="panel quiz learn"><span class="badge ${t}">${t === 'scratch' ? '🧩 Scratch' : '🌐 HTML'} · ${m.sp}</span><h1>${m.icon} ${esc(m.title)}</h1><p>${esc(m.note)}</p><h3>${tr('Contoh', 'Example')}</h3><pre>${esc(m.example)}</pre><p class="small">${tr('Poster nota', 'Note posters')}: ${posterMap.map(p => `<a href="#" onclick="posterView(${p});return false">${posterIds[p]}</a>`).join(' · ')}</p><div class="row"><button onclick="start(${i})">${tr('Mula latihan →', 'Start practice →')}</button> <button onclick="start(${i},true)">⏱ ${tr('Cabaran bermasa', 'Timed challenge')}</button></div></section>`);
}

/* ---------- Language ---------- */
function language() {
  d.lang = d.lang === 'en' ? 'ms' : 'en'; save();
  if (window.liveActive && window.renderLiveNow) return renderLiveNow(true);
  if (run && currentRoute.name === 'start') { toast(tr('Bahasa ditukar. Dipaparkan selepas kuiz ini.', 'Language changed. Shown after this quiz.')); return; }
  if (run) { toast(tr('Bahasa ditukar.', 'Language changed.')); return; }
  const name = currentRoute?.name;
  if (name && typeof window[name] === 'function' && name !== 'start') { restoring = true; try { window[name](...(currentRoute.args || [])); } finally { restoring = false; } } else home();
  toast(d.lang === 'en' ? 'English' : 'Bahasa Melayu');
}

/* ---------- Settings ---------- */
function setPref(k, v) { d[k] = v; save(); if (k === 'music') music(); if (k === 'lang') { language(); return; } }
function setLang(l) { if (d.lang !== l) { d.lang = l; save(); settings(); toast(l === 'en' ? 'Language: English' : 'Bahasa: Melayu'); } }
function settings() {
  const chk = (k, ms, en) => `<label class="switch"><input type="checkbox" ${d[k] ? 'checked' : ''} onchange="setPref('${k}',this.checked)"><span>${tr(ms, en)}</span></label>`;
  show(`<section class="panel settings6"><h1>⚙ ${tr('Tetapan', 'Settings')}</h1>
  <div class="set-card"><h2>👤 ${tr('Profil', 'Profile')}</h2><div class="row left"><span class="big-av">${d.avatar}</span><label>${tr('Nama samaran', 'Nickname')}<input id="setNick" maxlength="20" value="${esc(d.nickname || '')}" placeholder="Coder" onchange="d.nickname=this.value.trim()||'Coder';save();toast('${tr('Disimpan', 'Saved')} ✓')"></label></div><div class="row left"><button onclick="profilePage()">${tr('Buka profil penuh', 'Open full profile')}</button><button onclick="shop()">${tr('Kedai avatar', 'Avatar shop')}</button></div></div>
  <div class="set-card"><h2>🌍 ${tr('Bahasa antara muka', 'Interface language')}</h2><div class="seg"><button class="${d.lang !== 'en' ? 'on' : ''}" onclick="setLang('ms')">Bahasa Melayu</button><button class="${d.lang === 'en' ? 'on' : ''}" onclick="setLang('en')">English</button></div><p class="small">${tr('Menu, butang dan arahan bertukar bahasa. Soalan dan nota kurikulum kekal dalam Bahasa Melayu (ikut buku teks).', 'Menus, buttons and instructions change language. Curriculum questions and notes stay in Bahasa Melayu (as in the textbook).')}</p></div>
  <div class="set-card"><h2>🔊 ${tr('Bunyi', 'Sound')}</h2>${chk('sfx', 'Kesan bunyi', 'Sound effects')}${chk('music', 'Muzik latar', 'Background music')}<button class="ghost" onclick="tone(660);setTimeout(()=>tone(880),120)">▶ ${tr('Uji bunyi', 'Test sound')}</button></div>
  <div class="set-card"><h2>🖥 ${tr('Paparan', 'Display')}</h2>${chk('reduce', 'Kurangkan animasi', 'Reduce animation')}${chk('big', 'Teks lebih besar', 'Larger text')}</div>
  <div class="set-card"><h2>💾 ${tr('Data', 'Data')}</h2><p class="small">${tr('Kemajuan disimpan dalam pelayar ini sahaja.', 'Progress is saved in this browser only.')}</p><div class="row left"><button onclick="exportProgress()">⬇ ${tr('Muat turun kemajuan (JSON)', 'Download progress (JSON)')}</button><label class="filebtn">⬆ ${tr('Pulihkan daripada fail', 'Restore from file')}<input type="file" accept=".json,application/json" onchange="importProgress(this.files[0])"></label></div><div class="row left"><button class="danger" onclick="resetProgress()">🗑 ${tr('Set semula semua kemajuan', 'Reset all progress')}</button></div></div>
  <p class="small">CodeSpark V6 · DTQ3013 Kumpulan 1</p></section>`);
}
function exportProgress() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' })); a.download = 'codespark-kemajuan.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function importProgress(f) { if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); if (typeof j !== 'object' || !j || !('xp' in j)) throw 0; d = { ...defaults, ...j }; save(); settings(); toast(tr('Dipulihkan ✓', 'Restored ✓')); } catch { alert(tr('Fail tidak sah.', 'Invalid file.')); } }); }
function resetProgress() { if (!confirm(tr('Padam SEMUA kemajuan (XP, lencana, Story, kuiz buatan sendiri)?', 'Delete ALL progress (XP, badges, Story, your own quizzes)?'))) return; if (!confirm(tr('Betul-betul pasti? Tindakan ini tidak boleh diundur.', 'Really sure? This cannot be undone.'))) return; const lang = d.lang; d = { ...defaults, lang }; save(); home(); toast(tr('Kemajuan dipadam', 'Progress deleted')); }

/* ---------- Profile ---------- */
function profilePage() {
  const first = !d.nickname, acc = d.attempts.length ? Math.round(100 * d.attempts.reduce((s, a) => s + a.score, 0) / d.attempts.reduce((s, a) => s + a.total, 0)) : 0;
  const prices = i => i * 20, nextXp = 500 - (d.xp % 500);
  show(`<section class="panel profile6">${first ? `<div class="welcome">${art}<div><h1>${tr('Cipta profil anda', 'Create your profile')}</h1><p>${tr('Pilih nama samaran dan avatar. Anda boleh tukar bila-bila masa.', 'Pick a nickname and an avatar. You can change them any time.')}</p></div></div>` : `<h1>👤 ${tr('Profil', 'Profile')}</h1>`}
  <div class="prof-top"><div class="big-av xl" id="avPrev">${d.avatar}</div><div><label>${tr('Nama samaran', 'Nickname')}<input id="nickname" maxlength="20" value="${esc(d.nickname || '')}" placeholder="Coder" oninput="document.querySelector('#nameDemo').textContent=this.value||'Coder'"></label><p class="lvl">Lv ${level()} · <b id="nameDemo">${esc(d.nickname || 'Coder')}</b></p><div class="bar"><div class="fill" style="width:${d.xp % 500 / 5}%"></div></div><small>${nextXp} XP ${tr('lagi ke tahap seterusnya', 'to next level')}</small></div></div>
  <h2>${tr('Avatar', 'Avatar')}</h2><div class="av-grid">${AVATARS.map((a, i) => { const own = d.owned.includes(a); return `<button class="av ${a === d.avatar ? 'on' : ''}" onclick="pickAvatar(${i})"><span>${a}</span><small>${own ? (a === d.avatar ? tr('Dipakai', 'Equipped') : tr('Pilih', 'Select')) : '🪙 ' + prices(i)}</small></button>` }).join('')}</div>
  <div class="stat-grid"><div><b>${modules.filter(passed).length}/${modules.length}</b><small>${tr('Misi lulus', 'Missions passed')}</small></div><div><b>${(d.crystals || []).length}/6</b><small>💎 Story</small></div><div><b>${d.attempts.length}</b><small>${tr('Cubaan', 'Attempts')}</small></div><div><b>${acc}%</b><small>${tr('Ketepatan', 'Accuracy')}</small></div><div><b>⚡ ${d.xp}</b><small>XP</small></div><div><b>🪙 ${d.coins}</b><small>Coins</small></div></div>
  <h2>${tr('Lencana', 'Badges')}</h2><p>${d.badges.length ? d.badges.map(b => `<span class="chip">${esc(b)}</span>`).join(' ') : tr('Belum ada lencana. Selesaikan misi pertama!', 'No badges yet. Finish your first mission!')}</p>
  <div class="row left"><button class="gold" onclick="saveProfile(${first || profileNext ? 'true' : 'false'})">${first || profileNext ? tr('Simpan & teruskan →', 'Save & continue →') : tr('Simpan', 'Save')}</button><button onclick="progress()">${tr('Pencapaian', 'Achievements')}</button><button class="ghost" onclick="settings()">⚙ ${tr('Tetapan', 'Settings')}</button></div></section>`);
}
function pickAvatar(i) {
  const a = AVATARS[i];
  if (!d.owned.includes(a)) { if (d.coins < i * 20) return toast(tr('Coins tidak cukup', 'Not enough coins')); if (!confirm(tr(`Beli avatar ${a} dengan ${i * 20} coins?`, `Buy avatar ${a} for ${i * 20} coins?`))) return; d.coins -= i * 20; d.owned.push(a); }
  const keep = document.querySelector('#nickname')?.value; d.avatar = a; save(); profilePage(); if (keep != null) { document.querySelector('#nickname').value = keep; document.querySelector('#nameDemo').textContent = keep || 'Coder'; }
}
function saveProfile(go) {
  d.nickname = document.querySelector('#nickname').value.trim() || 'Coder'; save(); toast(tr('Profil disimpan ✓', 'Profile saved ✓'));
  if (go && profileNext) { const f = profileNext; profileNext = null; window[f](); } else if (go) worldMap(); else profilePage();
}

/* ---------- Join page ---------- */
function joinPage() {
  const pin = new URLSearchParams(location.search).get('pin') || '', saved = (() => { try { return JSON.parse(sessionStorage.getItem('cs-live') || 'null'); } catch { return null; } })();
  show(`<section class="panel join6"><h1>${tr('Sertai Kuiz', 'Join a Quiz')}</h1><p>${tr('Masukkan PIN 6 digit daripada guru/hos.', 'Enter the 6-digit PIN from your teacher/host.')}</p>
  <input id="code" class="pin" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="123456" value="${esc(pin)}" autocomplete="off"><input id="name" maxlength="20" placeholder="${tr('Nama samaran', 'Nickname')}" value="${esc(d.nickname || '')}" onkeydown="if(event.key==='Enter')joinRoom()">
  <div class="row"><button class="gold" onclick="joinRoom()">${tr('Sertai', 'Join')}</button><button class="ghost" onclick="home()">${tr('Laman utama', 'Home')}</button></div><p id="err" class="err"></p>${saved && !saved.host ? `<p><button onclick="resumeLive()">↻ ${tr('Sambung semula permainan', 'Resume game')} (${esc(saved.code)})</button></p>` : ''}</section>`);
}

/* ---------- Boot ---------- */
function boot() {
  applyPrefs(); save();
  const pin = new URLSearchParams(location.search).get('pin');
  if (pin) joinPage(); else home();
}
