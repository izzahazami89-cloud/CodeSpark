// Quiz Studio V6: form based question editor (+ paste import, copy from built-in sets, JSON share).
let sd = null;       // current draft {idx,title,qs:[{q,o:[4],c,e,code}]}
const SHAPES = ['▲', '◆', '●', '■'];
const blankQ = () => ({ q: '', o: ['', '', '', ''], c: 0, e: '', code: '' });

function builtinSets() {
  const mcq = list => list.filter(x => !x[5] || x[5] === 'mcq');
  return [
    ...modules.map((m, i) => ({ id: 'm' + i, title: (i < 5 ? '🧩 ' : '🌐 ') + m.sp + ' ' + m.title, qs: mcq([...m.questions, extras[i]]) })),
    ...storyBank.map((qs, i) => ({ id: 's' + i, title: '💎 Story: ' + storyMeta[i].n, qs: mcq(qs) })),
    { id: 'sboss', title: '👑 Story: Raja Bug', qs: mcq(storyBoss) }
  ];
}
function draftFrom(q) {
  return { title: q.title, qs: q.questions.map(x => ({ q: x[0], o: [...x[1], '', '', '', ''].slice(0, 4), c: x[2], e: x[3] || '', code: x[4] || '' })) };
}
function studio(idx) {
  idx = (idx === undefined || idx === null) ? -1 : +idx;
  const q = (d.custom || [])[idx];
  sd = q ? { idx, ...draftFrom(q) } : { idx: -1, title: '', qs: [blankQ(), blankQ(), blankQ()] };
  studioRender();
}
function studioRender(focusLast) {
  const sets = builtinSets();
  show(`<section class="panel studio6"><h1>🛠 Quiz Studio</h1>
  <p class="small">${tr('Isi borang di bawah: taip soalan, taip 2–4 jawapan, tandakan yang betul. Tidak perlu format khas.', 'Fill in the form: type the question, 2–4 answers, mark the correct one. No special format needed.')}</p>
  <div class="row left"><label>${tr('Kuiz', 'Quiz')} <select onchange="studio(this.value)"><option value="-1">${tr('➕ Kuiz baharu', '➕ New quiz')}</option>${(d.custom || []).map((x, i) => `<option value="${i}" ${i === sd.idx ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>
  <label>${tr('Salin soalan sedia ada', 'Copy existing questions')} <select id="sdCopy" onchange="sdCopy(this.value)"><option value="">—</option>${sets.map(s => `<option value="${s.id}">${esc(s.title)} (${s.qs.length})</option>`).join('')}</select></label></div>
  <label class="block">${tr('Tajuk kuiz', 'Quiz title')}<input id="sdTitle" maxlength="60" value="${esc(sd.title)}" placeholder="${tr('cth. Ulang kaji Bab 4', 'e.g. Chapter 4 revision')}" oninput="sd.title=this.value"></label>
  <div id="sdList">${sd.qs.map(sdCard).join('')}</div>
  <div class="row left"><button onclick="sdAdd()">➕ ${tr('Tambah soalan', 'Add question')}</button><span class="small" id="sdCount"></span></div>
  <details class="paste"><summary>📋 ${tr('Tampal banyak soalan sekali gus', 'Paste many questions at once')}</summary><p class="small">${tr('Satu soalan setiap baris: soalan | jawapan betul | salah | salah | salah', 'One question per line: question | correct answer | wrong | wrong | wrong')}</p><textarea id="sdPaste" rows="5" placeholder="Apakah output? | 15 | 10 | 5 | 105"></textarea><button onclick="sdImport()">${tr('Tambah ke senarai', 'Add to list')}</button></details>
  <div class="row"><button class="gold" onclick="sdSave(false)">💾 ${tr('Simpan', 'Save')}</button><button onclick="sdSave(true)">🎮 ${tr('Simpan & hos', 'Save & host')}</button><button class="ghost" onclick="sdExport()">⬇ JSON</button><label class="filebtn">⬆ JSON<input type="file" accept=".json" onchange="sdImportJson(this.files[0])"></label>${sd.idx >= 0 ? `<button class="danger" onclick="sdDelete()">🗑 ${tr('Padam', 'Delete')}</button>` : ''}<button class="ghost" onclick="hostPage()">${tr('Kembali', 'Back')}</button></div><p id="err" class="err"></p></section>`);
  sdCount(); if (focusLast) { const l = document.querySelectorAll('.sd-q textarea.qtxt'); l[l.length - 1]?.focus(); }
}
function sdCard(x, i) {
  return `<div class="sd-card"><div class="sd-head"><b>${tr('Soalan', 'Question')} ${i + 1}</b><button class="ghost sm" onclick="sdRemove(${i})" title="${tr('Buang', 'Remove')}">✕</button></div>
  <div class="sd-q"><textarea class="qtxt" rows="2" maxlength="300" placeholder="${tr('Taip soalan di sini...', 'Type the question here...')}" oninput="sd.qs[${i}].q=this.value;sdCount()">${esc(x.q)}</textarea></div>
  <details ${x.code ? 'open' : ''}><summary>🧩 ${tr('Tambah kod / blok Scratch / HTML (pilihan)', 'Add code / Scratch blocks / HTML (optional)')}</summary><textarea rows="4" class="mono" placeholder="set x kepada 5&#10;ubah x sebanyak 2&#10;katakan x" oninput="sd.qs[${i}].code=this.value">${esc(x.code)}</textarea></details>
  <div class="sd-opts">${x.o.map((o, j) => `<label class="sd-opt s${j}"><span class="shape">${SHAPES[j]}</span><input type="text" maxlength="120" value="${esc(o)}" placeholder="${tr('Jawapan', 'Answer')} ${j + 1}${j > 1 ? ' (' + tr('pilihan', 'optional') + ')' : ''}" oninput="sd.qs[${i}].o[${j}]=this.value;sdCount()"><span class="ok"><input type="radio" name="c${i}" ${x.c === j ? 'checked' : ''} onchange="sd.qs[${i}].c=${j}"> ${tr('Betul', 'Correct')}</span></label>`).join('')}</div>
  <input type="text" maxlength="400" value="${esc(x.e)}" placeholder="${tr('Penerangan jawapan (pilihan)', 'Explanation (optional)')}" oninput="sd.qs[${i}].e=this.value"></div>`;
}
function sdSync() { sd.title = document.querySelector('#sdTitle')?.value ?? sd.title; }
function sdAdd() { sdSync(); sd.qs.push(blankQ()); studioRender(true); }
function sdRemove(i) { sdSync(); sd.qs.splice(i, 1); if (!sd.qs.length) sd.qs.push(blankQ()); studioRender(); }
function sdCount() { const ok = sd.qs.filter(q => q.q.trim() && q.o.filter(o => o.trim()).length >= 2).length, el = document.querySelector('#sdCount'); if (el) el.textContent = ok + '/' + sd.qs.length + ' ' + tr('soalan lengkap', 'questions complete'); }
function sdCopy(id) {
  if (!id) return; sdSync(); const s = builtinSets().find(x => x.id === id); if (!s) return;
  const add = s.qs.map(x => ({ q: x[0], o: [...x[1], '', '', '', ''].slice(0, 4), c: x[2], e: x[3] || '', code: x[4] && x[4] !== '___' ? x[4] : '' }));
  sd.qs = sd.qs.filter(q => q.q.trim() || q.o.some(o => o.trim())).concat(add); if (!sd.title) sd.title = s.title.replace(/^\S+\s/, ''); studioRender(); toast(add.length + ' ' + tr('soalan disalin — boleh diedit', 'questions copied — you can edit them'));
}
function sdImport() {
  sdSync(); const rows = document.querySelector('#sdPaste').value.split('\n').map(x => x.split('|').map(s => s.trim())).filter(r => r.join('').length);
  const bad = rows.findIndex(r => r.length < 3 || r.length > 5 || r.some(x => !x));
  if (bad >= 0) return document.querySelector('#err').textContent = tr(`Baris ${bad + 1} tidak sah: perlu 3–5 medan (soalan | betul | salah ...).`, `Line ${bad + 1} invalid: needs 3–5 fields (question | correct | wrong ...).`);
  sd.qs = sd.qs.filter(q => q.q.trim() || q.o.some(o => o.trim())).concat(rows.map(r => ({ q: r[0], o: [...r.slice(1), '', '', '', ''].slice(0, 4), c: 0, e: '', code: '' })));
  studioRender(); toast(rows.length + ' ' + tr('soalan ditambah', 'questions added'));
}
function sdBuild() {
  sdSync(); const title = sd.title.trim(), out = [];
  if (!title) return { error: tr('Isi tajuk kuiz.', 'Enter a quiz title.') };
  for (let i = 0; i < sd.qs.length; i++) {
    const x = sd.qs[i]; if (!x.q.trim() && !x.o.some(o => o.trim())) continue;
    if (!x.q.trim()) return { error: tr(`Soalan ${i + 1}: taip soalan.`, `Question ${i + 1}: type the question.`) };
    const kept = x.o.map((o, j) => ({ o: o.trim(), j })).filter(a => a.o);
    if (kept.length < 2) return { error: tr(`Soalan ${i + 1}: perlu sekurang-kurangnya 2 jawapan.`, `Question ${i + 1}: needs at least 2 answers.`) };
    const ci = kept.findIndex(a => a.j === x.c);
    if (ci < 0) return { error: tr(`Soalan ${i + 1}: jawapan yang ditanda "Betul" kosong.`, `Question ${i + 1}: the answer marked "Correct" is empty.`) };
    const t = [x.q.trim(), kept.map(a => a.o), ci, x.e.trim() || tr('Jawapan betul: ', 'Correct answer: ') + kept[ci].o]; if (x.code.trim()) t.push(x.code.replace(/\s+$/, ''));
    out.push(t);
  }
  if (!out.length) return { error: tr('Tambah sekurang-kurangnya 1 soalan.', 'Add at least 1 question.') };
  if (out.length > 60) return { error: tr('Maksimum 60 soalan.', 'Maximum 60 questions.') };
  return { quiz: { title, questions: out } };
}
function sdSave(host) {
  const r = sdBuild(); if (r.error) return document.querySelector('#err').textContent = r.error;
  d.custom ??= []; if (sd.idx >= 0) d.custom[sd.idx] = r.quiz; else { d.custom.push(r.quiz); sd.idx = d.custom.length - 1; }
  save(); toast(tr('Kuiz disimpan ✓', 'Quiz saved ✓')); if (host) hostPage('c' + sd.idx); else studioRender();
}
function sdDelete() { if (!confirm(tr('Padam kuiz ini?', 'Delete this quiz?'))) return; d.custom.splice(sd.idx, 1); save(); hostPage(); }
function sdExport() { const r = sdBuild(); if (r.error) return document.querySelector('#err').textContent = r.error; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r.quiz, null, 1)], { type: 'application/json' })); a.download = r.quiz.title.replace(/[^\w-]+/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function sdImportJson(f) {
  if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); if (!j.title || !Array.isArray(j.questions)) throw 0; sd = { idx: -1, ...draftFrom(j) }; studioRender(); toast(tr('Kuiz diimport — tekan Simpan', 'Quiz imported — press Save')); } catch { document.querySelector('#err').textContent = tr('Fail JSON tidak sah.', 'Invalid JSON file.'); } });
}
