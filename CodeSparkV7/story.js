// Story Adventure V6: its own question bank (different from Training World) + clear flow.
const storyBank = [
  // 1. Hutan Terpesona - pemboleh ubah
  [
    ['Sparky mahu menyimpan bilangan kristal yang dikutip. Blok manakah paling sesuai untuk memberi nilai awal 0?', ['katakan kristal', 'set kristal kepada 0', 'ulangkan kristal kali', 'jika kristal maka'], 1, 'Blok set menetapkan nilai awal pemboleh ubah, contohnya set kristal kepada 0.'],
    ['Apakah output atur cara ini?', ['2', '3', '5', '32'], 2, 'Mula-mula kristal = 3, kemudian ditambah 2 menjadi 5.', 'set kristal kepada 3\nubah kristal sebanyak 2\nkatakan kristal'],
    ['Apakah nilai c?', ['80', '16', '24', '5'], 3, '20 dibahagi 4 = 5.', 'set a kepada 20\nset b kepada 4\nset c kepada a / b\nkatakan c'],
    ['Berapakah nilai nyawa pada akhir atur cara?', ['4', '2', '3', '-1'], 1, 'Nyawa 3 dikurangkan 1 (ubah sebanyak -1) menjadi 2.', 'set nyawa kepada 3\nubah nyawa sebanyak -1\nkatakan nyawa'],
    ['Susun blok supaya Sparky mengira jumlah harga 3 buah kristal.', ['set harga kepada 5', 'set jumlah kepada harga * 3', 'katakan jumlah'], 0, 'Nilai harga ditetapkan dahulu, kemudian jumlah dikira, kemudian dipaparkan.', null, 'order'],
    ['Taip operator yang menolak nilai.', ['-'], 0, 'Operator tolak ialah -. Contoh: 10 - 4 = 6.', 'set baki kepada 10 ? 4   # baki 6', 'text']
  ],
  // 2. Lembah Keputusan - pilihan
  [
    ['Apakah output atur cara ini?', ['Boleh masuk', 'Belum cukup umur', '15', 'Tiada output'], 1, '15 tidak lebih daripada 17, maka bahagian jika tidak dijalankan.', 'set umur kepada 15\njika umur > 17 maka\n  katakan "Boleh masuk"\njika tidak\n  katakan "Belum cukup umur"'],
    ['Struktur jika... jika tidak, jika... jika tidak sesuai apabila terdapat...', ['hanya satu tindakan', 'lebih daripada dua kemungkinan tindakan', 'arahan tanpa syarat', 'ulangan tanpa henti'], 1, 'Pelbagai pilihan memilih satu tindakan daripada beberapa kemungkinan.'],
    ['Apakah output atur cara ini?', ['A', 'B', 'C', 'A dan B'], 0, 'Syarat pertama (90 > 79) benar, maka syarat seterusnya tidak disemak.', 'set skor kepada 90\njika skor > 79 maka\n  katakan "A"\njika tidak, jika skor > 49 maka\n  katakan "B"\njika tidak\n  katakan "C"'],
    ['Jika hujan, bawa payung. Tiada tindakan lain jika tidak hujan. Ini struktur apa?', ['Ulangan', 'Dwipilihan', 'Pelbagai pilihan', 'Pilihan tunggal'], 3, 'Hanya satu tindakan apabila syarat benar, maka ia pilihan tunggal.'],
    ['Susun blok supaya "Lulus" dipaparkan apabila markah melebihi 49.', ['set markah kepada 55', 'jika markah > 49 maka', '  katakan "Lulus"'], 0, 'Tetapkan markah, semak syarat, kemudian tindakan berada di dalam blok jika.', null, 'order'],
    ['Taip simbol yang bermaksud "lebih besar daripada".', ['>'], 0, 'Simbol > bermaksud lebih besar daripada.', 'jika markah ? 49 maka\n  katakan "Lulus"', 'text']
  ],
  // 3. Gua Ulangan - ulangan & fasa pembangunan
  [
    ['Sparky mahu melompat tanpa henti sehingga permainan tamat. Blok ulangan manakah sesuai?', ['repeat until', 'forever', 'if', 'set'], 1, 'Forever mengulang arahan secara berterusan.'],
    ['Berapa kali perkataan Hore dipaparkan?', ['1', '5', '10', '0'], 1, 'Blok ulangkan 5 kali menjalankan arahan sebanyak lima kali.', 'ulangkan 5 kali\n  katakan "Hore"'],
    ['Apakah nilai jumlah pada akhir atur cara?', ['3', '2', '6', '8'], 2, 'Jumlah bertambah 2 sebanyak tiga kali: 2 + 2 + 2 = 6.', 'set jumlah kepada 0\nulangkan 3 kali\n  ubah jumlah sebanyak 2\nkatakan jumlah'],
    ['Fasa manakah menulis arahan sebenar dalam bahasa pengaturcaraan?', ['Analisis masalah', 'Reka bentuk', 'Pengekodan', 'Dokumentasi'], 2, 'Dalam fasa pengekodan, pengatur cara menulis arahan atur cara.'],
    ['Susun lima fasa pembangunan atur cara dengan betul.', ['Analisis masalah', 'Reka bentuk', 'Pengekodan', 'Pengujian dan pemepijatan', 'Dokumentasi'], 0, 'Urutan: analisis masalah, reka bentuk, pengekodan, pengujian dan pemepijatan, dokumentasi.', null, 'order'],
    ['Taip nama blok ulangan Scratch yang berulang selama-lamanya (satu perkataan Inggeris).', ['forever'], 0, 'Blok forever mengulang arahan tanpa henti.', null, 'text']
  ],
  // 4. Kubu Ralat - ralat
  [
    ['Pengguna mahu hasil tambah 8 + 2 = 10, tetapi atur cara memaparkan 6. Apakah jenis ralat?', ['Ralat sintaks', 'Ralat masa larian', 'Ralat logik', 'Tiada ralat'], 2, 'Atur cara berjalan tetapi outputnya salah kerana operator - digunakan. Ini ralat logik.', 'set a kepada 8\nset b kepada 2\nset hasil kepada a - b\nkatakan hasil'],
    ['Atur cara tidak boleh dijalankan kerana arahan "katakann" dieja salah. Apakah jenis ralat?', ['Ralat logik', 'Ralat sintaks', 'Ralat masa larian', 'Dokumentasi'], 1, 'Kesalahan penulisan arahan ialah ralat sintaks.'],
    ['Selepas membetulkan ralat, apakah langkah seterusnya?', ['Uji semula atur cara', 'Padam atur cara', 'Tukar nama pemboleh ubah', 'Matikan komputer'], 0, 'Atur cara perlu diuji semula untuk memastikan ralat sudah hilang.'],
    ['Apakah output atur cara ini?', ['Besar', '5', 'Tiada output', 'Ralat'], 2, '5 tidak lebih daripada 10, maka blok katakan tidak dijalankan.', 'set x kepada 5\njika x > 10 maka\n  katakan "Besar"'],
    ['Susun empat langkah menguji atur cara.', ['Jalankan atur cara', 'Bandingkan output dengan hasil dijangka', 'Kenal pasti dan betulkan ralat', 'Uji semula'], 0, 'Jalankan, bandingkan, betulkan, kemudian uji semula.', null, 'order'],
    ['Taip operator yang betul supaya hasil = 12.', ['*'], 0, '3 * 4 = 12, maka operator darab (*) diperlukan.', 'set a kepada 3\nset b kepada 4\nset hasil kepada a ? b   # hasil 12', 'text']
  ],
  // 5. Kampung HTML
  [
    ['Tag manakah menghasilkan heading terbesar?', ['<h6>', '<h1>', '<p>', '<head>'], 1, '<h1> ialah heading peringkat tertinggi dan paling besar.'],
    ['Di manakah tag <title> diletakkan?', ['Dalam <p>', 'Selepas </html>', 'Dalam <head>', 'Dalam <img>'], 2, 'Tag title berada di dalam head.'],
    ['Apakah tag penutup bagi <p>?', ['<p/>', '</body>', '<end p>', '</p>'], 3, 'Tag penutup menggunakan garis condong di hadapan nama tag: </p>.'],
    ['Apakah fungsi bahagian <head>?', ['Memaparkan kandungan utama', 'Menyimpan maklumat halaman seperti title', 'Membuat pautan', 'Memasukkan imej'], 1, 'Head mengandungi maklumat halaman; kandungan yang dipaparkan berada dalam body.'],
    ['Susun struktur halaman Kampung HTML.', ['<html>', '<head><title>Kampung</title></head>', '<body>', '<p>Selamat datang</p>', '</body>', '</html>'], 0, 'html membungkus head dan body; perenggan berada dalam body.', null, 'order'],
    ['Taip tag pembuka bagi heading peringkat 2.', ['<h2>'], 0, 'Heading peringkat 2 menggunakan tag <h2>.', null, 'text']
  ],
  // 6. Istana Web
  [
    ['Apakah fungsi atribut alt pada tag <img>?', ['Menyimpan alamat imej', 'Memaparkan teks alternatif jika imej tidak dapat dipaparkan', 'Menetapkan warna latar', 'Membuat pautan'], 1, 'Atribut alt memberi teks alternatif untuk imej.', '<img src="istana.png" alt="Istana Web">'],
    ['Ke manakah pelayar pergi apabila pautan ini diklik?', ['Aktiviti', 'Halaman semasa', 'aktiviti.html', 'Tiada'], 2, 'Atribut href menyimpan destinasi pautan, iaitu aktiviti.html.', '<a href="aktiviti.html">Aktiviti</a>'],
    ['Tag <option> diletakkan dalam tag apa untuk menghasilkan menu pilihan?', ['<nav>', '<img>', '<select>', '<title>'], 2, 'Tag option berada di dalam tag select.'],
    ['Tag manakah sesuai untuk mengumpulkan pautan navigasi?', ['<nav>', '<h1>', '<textarea>', '<title>'], 0, 'Tag nav digunakan untuk kumpulan pautan navigasi.'],
    ['Susun menu navigasi ini dengan betul.', ['<nav>', '<a href="index.html">Utama</a>', '</nav>'], 0, 'nav membungkus pautan di dalamnya.', null, 'order'],
    ['Taip atribut yang menyimpan alamat fail imej dalam tag <img>.', ['src'], 0, 'Atribut src menentukan lokasi fail imej.', '<img ?="bunga.jpg" alt="Bunga">', 'text']
  ]
];

const storyBoss = [
  ['Apakah nilai x pada akhir atur cara?', ['12', '14', '6', '8'], 1, '2 + 4 + 4 + 4 = 14.', 'set x kepada 2\nulangkan 3 kali\n  ubah x sebanyak 4\nkatakan x'],
  ['Apakah output atur cara ini?', ['Sederhana', 'Panas', '32', 'Ralat'], 1, '32 melebihi 30, maka Panas dipaparkan.', 'set suhu kepada 32\njika suhu > 30 maka\n  katakan "Panas"\njika tidak\n  katakan "Sederhana"'],
  ['Raja Bug mengira luas segi empat tepat menggunakan operator +. Apakah jenis ralat ini?', ['Ralat sintaks', 'Ralat masa larian', 'Dokumentasi', 'Ralat logik'], 3, 'Atur cara berjalan tetapi hasilnya salah, maka ia ralat logik.'],
  ['Apakah pseudokod?', ['Jenis ralat', 'Tag HTML', 'Penerangan langkah atur cara dalam bahasa mudah (MULA hingga TAMAT)', 'Blok Scratch'], 2, 'Pseudokod menerangkan langkah penyelesaian dalam bahasa mudah, bermula dengan MULA dan berakhir dengan TAMAT.'],
  ['Apakah fungsi atribut src?', ['Teks alternatif', 'Menetapkan lokasi fail imej', 'Saiz imej', 'Warna imej'], 1, 'src menentukan lokasi fail imej.', '<img src="raja.png" alt="Raja Bug">'],
  ['Tag <h1> hingga <h6> digunakan untuk apa?', ['Pautan', 'Imej', 'Menu pilihan', 'Heading'], 3, 'Tag h1 hingga h6 ialah heading dari paling besar hingga paling kecil.'],
  ['Susun atur cara supaya kiraan dipaparkan selepas bertambah 3 kali.', ['set kiraan kepada 0', 'ulangkan 3 kali', '  ubah kiraan sebanyak 1', 'katakan kiraan'], 0, 'Tetapkan nilai awal, ulang penambahan, kemudian paparkan.', null, 'order'],
  ['Taip nama blok ulangan yang tidak pernah berhenti (satu perkataan Inggeris).', ['forever'], 0, 'Forever mengulang tanpa henti.', null, 'text']
];

const storyMeta = [
  { n: 'Hutan Terpesona', en: 'Enchanted Forest', topic: 'Scratch · 4.1.1', icon: '🌲',
    ms: 'Hutan ini menyimpan Kristal Pertama. Pokok-pokoknya hanya terbuka kepada sesiapa yang faham pemboleh ubah dan operator.',
    enx: 'This forest hides the First Crystal. The trees only open for those who understand variables and operators.',
    done: 'Kristal Pertama bersinar! Pemboleh ubah kini menyimpan kuasa untuk Sparky.', doneEn: 'The First Crystal glows! Variables now hold power for Sparky.' },
  { n: 'Lembah Keputusan', en: 'Valley of Decisions', topic: 'Scratch · 4.1.2', icon: '🚦',
    ms: 'Jalan bercabang di lembah ini. Pilih tindakan yang betul berdasarkan syarat.',
    enx: 'The path forks in this valley. Choose the right action based on the condition.',
    done: 'Kristal Kedua diperoleh. Sparky tahu memilih laluan yang betul!', doneEn: 'Second Crystal found. Sparky can now pick the right path!' },
  { n: 'Gua Ulangan', en: 'Looping Caverns', topic: 'Scratch · 4.1.3–4.1.4', icon: '🔁',
    ms: 'Gema bergaung berulang-ulang di dalam gua. Hanya blok ulangan dan fasa pembangunan boleh memecahkan gema.',
    enx: 'Echoes repeat again and again in this cave. Only loop blocks and the program development phases can break them.',
    done: 'Kristal Ketiga! Gema berhenti pada masa yang tepat.', doneEn: 'Third Crystal! The echo stops at just the right time.' },
  { n: 'Kubu Ralat', en: 'Bug Fortress', topic: 'Scratch · 4.1.5', icon: '🛠️',
    ms: 'Kubu ini dipenuhi bug. Kenal pasti jenis ralat dan baiki atur cara.',
    enx: 'This fortress is crawling with bugs. Identify the error type and fix the program.',
    done: 'Kristal Keempat! Bug-bug lari bertempiaran.', doneEn: 'Fourth Crystal! The bugs scatter in panic.' },
  { n: 'Kampung HTML', en: 'HTML Village', topic: 'HTML · 4.2.1–4.2.3', icon: '🏡',
    ms: 'Penduduk kampung hanya faham bahasa tag. Bantu mereka membina halaman web.',
    enx: 'The villagers only understand the language of tags. Help them build a web page.',
    done: 'Kristal Kelima! Kampung kini mempunyai laman web sendiri.', doneEn: 'Fifth Crystal! The village now has its own web page.' },
  { n: 'Istana Web', en: 'Web Crystal Castle', topic: 'HTML · 4.2.4–4.2.9', icon: '🏰',
    ms: 'Istana terakhir dikawal oleh pautan, imej dan menu. Satu langkah lagi sebelum Raja Bug.',
    enx: 'The last castle is guarded by links, images and menus. One step before the Bug King.',
    done: 'Kristal Keenam! Semua kristal terkumpul. Raja Bug menanti!', doneEn: 'Sixth Crystal! All crystals collected. The Bug King awaits!' }
];

function storyText(i, k) { const m = storyMeta[i]; return k === 'name' ? tr(m.n, m.en) : k === 'intro' ? tr(m.ms, m.enx) : tr(m.done, m.doneEn); }

function storyRun(i, qs, replay) {
  run = { i, qs, timed: false, deadline: Date.now() + 30000, n: 0, score: 0, xp: 0, streak: 0, max: 0, locked: false, answers: [], responses: [], used: false, assisted: false, hidden: [], order: [], double: false, shield: false, story: true, adventure: true, replay: !!replay };
  music(); quiz();
}
function startStory(i, replay) { storyRun(i, storyBank[i], replay); }
function startStoryBoss() {
  d.crystals ??= [];
  if (d.crystals.length < 6) return alert(tr('Kumpulkan 6 kristal dahulu.', 'Collect all 6 crystals first.'));
  storyRun(-1, storyBoss, false); run.boss = true;
}

// Replace the adventure hooks: chapter challenge uses the story bank, not Training World.
function challengeCrystal() {
  if (adventureX < 75) return alert('Walk closer to the crystal first.');
  if (adventureBusy) return;
  adventureBusy = true; stopAdventure(); startStory(d.crystals.length);
}

// Show chapter name instead of module title while a story quiz runs.
const _quizBase = quiz;
quiz = function () {
  _quizBase();
  if (run && run.story && run.i >= 0) { const s = document.querySelector('.quiz p small'); if (s) s.textContent = '💎 ' + storyText(run.i, 'name') + ' · ' + (run.n + 1) + '/' + run.qs.length; }
  if (run && run.story && run.i < 0) { const s = document.querySelector('.quiz p small'); if (s) s.textContent = 'Raja Bug · ' + (run.n + 1) + '/' + run.qs.length; }
};

const _finishBase = finish;
finish = async function () {
  if (!run || !run.story) return _finishBase();
  const r = run, total = r.qs.length, pass = r.score / total >= .6, perfect = r.score === total, old = level();
  d.crystals ??= [];
  let coins = pass ? 25 + (perfect ? 15 : 0) : 5, firstTime = false;
  if (!r.boss && pass && d.crystals.length === r.i) { d.crystals.push(r.i); firstTime = true; }
  if (r.boss && pass && !d.bossDefeated) { d.bossDefeated = true; firstTime = true; }
  d.xp += r.xp; d.coins += coins;
  d.attempts.push({ module: r.boss ? 'story-boss' : 'story-' + (r.i + 1), score: r.score, total, assisted: r.assisted, date: new Date().toISOString() });
  d.storyBest ??= {}; const key = r.boss ? 'boss' : r.i; d.storyBest[key] = Math.max(d.storyBest[key] || 0, r.score);
  for (const [b, ok] of [['💎 Crystal Finder', d.crystals.length >= 1], ['📖 Penyelamat Kristal', !!d.bossDefeated], ['🐲 Boss Slayer', r.boss && perfect], ['🔥 On Fire', r.max >= 5]]) if (ok && !d.badges.includes(b)) d.badges.push(b);
  save(); if (pass) confetti(); sound(pass);
  const nextBtn = r.boss ? '' : pass && !r.replay ? `<button class="gold" onclick="adventure()">${d.crystals.length >= 6 ? tr('Hadapi Raja Bug ⚔', 'Face the Bug King ⚔') : tr('Teruskan pengembaraan →', 'Continue adventure →')}</button>` : '';
  const retry = !pass ? `<button class="gold" onclick="${r.boss ? 'startStoryBoss()' : 'startStory(' + r.i + ',' + r.replay + ')'}">${tr('Cuba lagi', 'Try again')}</button>` : '';
  const head = r.boss ? (pass ? tr('Raja Bug tewas!', 'The Bug King is defeated!') : tr('Raja Bug masih kuat!', 'The Bug King is still strong!')) : (pass ? tr('Kristal diperoleh!', 'Crystal collected!') : tr('Kristal belum terbuka', 'The crystal stays locked'));
  const story = r.boss ? (pass ? tr('Kerajaan selamat! Semua kod kembali bersinar.', 'The kingdom is safe! All the code shines again.') : tr('Perlukan sekurang-kurangnya 60% untuk menewaskan Raja Bug.', 'You need at least 60% to defeat the Bug King.')) : (pass ? storyText(r.i, 'done') : tr('Perlukan sekurang-kurangnya 60%. Baca nota di Library dan cuba lagi.', 'You need at least 60%. Read the notes in the Library and try again.'));
  show(`<section class="panel quiz story-result"><h1>${pass ? (r.boss ? '🏆' : '💎') : '🧱'} ${head}</h1><h2>${r.score}/${total} · ${Math.round(100 * r.score / total)}%</h2><p>${story}</p><p>+${r.xp} XP · +${coins} coins ${level() > old ? '· LEVEL UP!' : ''} ${firstTime && !r.boss ? '· 💎 ' + d.crystals.length + '/6' : ''}</p><div class="row">${nextBtn}${retry}<button class="ghost" onclick="story()">${tr('Halaman Story', 'Story page')}</button><button class="ghost" onclick="library()">${tr('Baca nota', 'Read notes')}</button></div><h2>${tr('Semak jawapan', 'Review answers')}</h2>${r.answers.map(a => `<div class="feedback"><b>${a.ok ? '✓' : '✗'} ${esc(a.q)}</b><p>${esc(a.ex)}</p><small>${esc(a.correct)}</small></div>`).join('')}</section>`);
};

function story() {
  d.crystals ??= [];
  const c = d.crystals.length, cur = Math.min(c, 5);
  const steps = [tr('Berjalan ke kristal di setiap bab (anak panah / butang ◀ ▶).', 'Walk to the crystal in each chapter (arrow keys / ◀ ▶ buttons).'),
    tr('Jawab 6 soalan baharu bab itu. Lulus ≥ 60% untuk membuka kristal.', 'Answer that chapter\'s 6 new questions. Score ≥ 60% to unlock the crystal.'),
    tr('Kumpul 6 kristal, kemudian lawan Raja Bug (8 soalan campuran).', 'Collect 6 crystals, then fight the Bug King (8 mixed questions).')];
  show(`<section class="panel story-page"><div class="story-head">${art}<div><h1>The Lost Code Crystals</h1><p>${tr('Raja Bug telah mencuri Kristal Kod! Bantu Sparky mengutip semula 6 kristal dan menyelamatkan kerajaan.', 'The Bug King stole the Code Crystals! Help Sparky win back all 6 crystals and save the kingdom.')}</p></div></div>
  <div class="howto"><h2>${tr('Cara bermain', 'How to play')}</h2><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="note">${tr('Soalan Story ialah set baharu (44 soalan) dan berbeza daripada Training World. Training = belajar dan buka misi; Story = cabaran pengembaraan.', 'Story questions are a new set (44 questions), different from Training World. Training = learn and unlock missions; Story = the adventure challenge.')}</p></div>
  <div class="chapters">${storyMeta.map((m, i) => { const st = i < c ? 'done' : i === c ? 'now' : 'lock'; const best = d.storyBest?.[i]; return `<div class="chapter ${st}"><span class="ci">${st === 'lock' ? '🔒' : m.icon}</span><div><strong>${i + 1}. ${storyText(i, 'name')}</strong><small>${m.topic}${best != null ? ' · ' + tr('terbaik', 'best') + ' ' + best + '/6' : ''}</small></div>${st === 'done' ? `<button class="ghost" onclick="startStory(${i},true)">${tr('Ulang', 'Replay')}</button>` : ''}<span class="gem">${i < c ? '💎' : '◇'}</span></div>` }).join('')}
  <div class="chapter boss ${c >= 6 ? (d.bossDefeated ? 'done' : 'now') : 'lock'}"><span class="ci">${c >= 6 ? '👑' : '🔒'}</span><div><strong>${tr('Raja Bug (Boss)', 'Bug King (Boss)')}</strong><small>${tr('8 soalan campuran', '8 mixed questions')}${d.storyBest?.boss != null ? ' · ' + tr('terbaik', 'best') + ' ' + d.storyBest.boss + '/8' : ''}</small></div>${c >= 6 ? `<button class="ghost" onclick="startStoryBoss()">${d.bossDefeated ? tr('Lawan semula', 'Fight again') : tr('Lawan!', 'Fight!')}</button>` : ''}<span class="gem">${d.bossDefeated ? '🏆' : '◇'}</span></div></div>
  <p class="chapter-intro"><b>${c >= 6 ? '' : storyText(cur, 'name') + ': '}</b>${c >= 6 ? (d.bossDefeated ? tr('Kerajaan sudah selamat. Anda boleh ulang bab atau lawan Raja Bug semula.', 'The kingdom is safe. Replay any chapter or fight the Bug King again.') : tr('Semua kristal sudah terkumpul. Hadapi Raja Bug!', 'All crystals collected. Face the Bug King!')) : storyText(cur, 'intro')}</p>
  <div class="row"><button class="gold" onclick="${c >= 6 ? 'startStoryBoss()' : 'adventure()'}">${c >= 6 ? tr('Lawan Raja Bug ⚔', 'Fight the Bug King ⚔') : c ? tr('Sambung pengembaraan', 'Continue adventure') : tr('Mula pengembaraan', 'Start adventure')}</button><button onclick="training()">${tr('Training World', 'Training World')}</button><button class="ghost" onclick="resetStory()">${tr('Set semula Story', 'Reset story')}</button></div></section>`);
}
function resetStory() { if (!confirm(tr('Set semula kemajuan Story? XP dan lencana kekal.', 'Reset Story progress? XP and badges stay.'))) return; d.crystals = []; d.bossDefeated = false; d.storyBest = {}; save(); story(); }
