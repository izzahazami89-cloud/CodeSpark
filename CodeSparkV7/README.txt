CODESPARK V6 - Asas Sains Komputer Tingkatan 1, Bab 4 Kod Arahan (DTQ3013 Kumpulan 1)

JALANKAN SETEMPAT
1. Ekstrak folder. Node.js diperlukan (nodejs.org).
2. Klik dua kali START-LARAGON.bat (atau: node server.js). Buka http://localhost:8080
3. Port lain: set PORT=8081 dahulu.
4. Letak di internet: baca DEPLOY.md (perlu hos yang boleh jalankan Node, mis. Render).

APA YANG BARU DALAM V6
- Training World: setiap misi ada label topik (Scratch 4.1 / HTML 4.2) dan contoh blok.
  Semua kod dalam soalan, nota dan Bug Lab dipaparkan sebagai BLOK SCRATCH sebenar
  (set / ubah / katakan / bergerak / ulangkan / jika) atau HTML berwarna.
- Story Adventure: bank soalan SENDIRI (36 soalan bab + 8 soalan Raja Bug), bukan salinan Training.
  Halaman Story menerangkan cara bermain, senarai bab, kemajuan kristal, ulang bab, set semula.
- Quiz Studio: borang mudah (soalan, 2-4 jawapan, tanda yang betul, penerangan, blok kod pilihan).
  Boleh salin soalan sedia ada, tampal banyak soalan, eksport/import JSON.
- Hos / Sertai Kuiz (gaya Kahoot): PIN 6 digit + pautan ?pin=, lobi, pemasa setiap soalan,
  markah ikut kelajuan + bonus streak, paparan jawapan + graf taburan, papan markah, podium, CSV.
- Settings / Language / Profile berfungsi: bahasa antara muka BM/EN (tukar serta-merta),
  bunyi, kurangkan animasi, teks besar, profil + avatar + statistik, muat turun/pulih/padam kemajuan.

DATA
- Kemajuan pelajar disimpan dalam pelayar (localStorage). MySQL pilihan (START-MYSQL.bat) hanya
  menyimpan salinan; pemulihan ke peranti lain tidak dilaksanakan.
- Bilik kuiz langsung disimpan dalam memori server; hilang jika server dimulakan semula.

HAD YANG PERLU DINYATAKAN DENGAN JUJUR DALAM LAPORAN
- Bahasa penuh: menu dan butang dwibahasa, tetapi soalan dan nota kekal Bahasa Melayu (ikut buku teks).
- Kuiz langsung menyokong soalan aneka pilihan sahaja (soalan susun/taip hanya dalam mod solo).
- Story ialah permainan berjalan ringkas + kuiz, bukan permainan 2.5D penuh.
- Tiada akaun/log masuk; keselamatan sesuai untuk kegunaan kelas, bukan produksi besar.
- Diuji dalam Chrome (skrip automatik) dan ujian API; belum diuji pada Safari/iPhone atau 30+ pemain serentak.

--- V6.1: Training World penuh Bab 4 ---
15 misi, satu bagi setiap subtopik buku teks Tingkatan 1: 4.1.1-4.1.5 (Scratch) dan 4.2.1-4.2.10 (HTML),
setiap misi 5 soalan + 1 soalan tambahan (taip/susun) dan dipadankan dengan poster nota yang sama.
Misi dibuka berurutan dalam setiap bahagian (4.1 dan 4.2 boleh dimulakan serentak).
