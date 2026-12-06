# Cara letak CodeSpark di internet

CodeSpark bukan laman statik. Ia ada pelayan Node.js (untuk PIN, Hos Kuiz dan Join Kuiz).
Jadi GitHub Pages, Netlify drop, atau folder Laragon sahaja TIDAK cukup: Story dan Training
akan jalan, tetapi Hos/Join Kuiz tidak akan berfungsi. Guna hos yang boleh jalankan Node.

## Pilihan A (disyorkan): Render.com, percuma

1. Padam folder `assets/references` (gambar konsep reka bentuk, 20MB+, tidak digunakan oleh app).
2. Letak seluruh folder CodeSparkV6 dalam satu repositori GitHub (Upload files pun boleh).
3. Di render.com: New + > Web Service > sambung repositori itu.
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `node server.js`
   - Environment variable: `TEACHER_PASSWORD` = kata laluan guru pilihan anda
     (jika ditetapkan, hanya orang yang tahu kata laluan boleh Hos Kuiz; pelajar masih boleh Join tanpa kata laluan)
4. Tekan Create. Selepas ~2 minit anda dapat pautan `https://codespark-xxxx.onrender.com`.
5. Semak: buka `/healthz` (mesti keluar `ok`).

Pilihan: guna `render.yaml` (New + > Blueprint) supaya tetapan di atas diisi automatik.

### Perkara yang perlu anda tahu (Render percuma)
- Server "tidur" selepas ~15 minit tiada pelawat. Lawatan pertama selepas itu ambil 30-60 saat.
  Buka pautan 2 minit sebelum demo/rakaman.
- Bilik kuiz langsung disimpan dalam memori. Jika server tidur/mula semula, bilik hilang
  (pemain nampak "Bilik sudah ditutup"). Cipta PIN baharu.
- Kemajuan pelajar (XP, lencana, Story) disimpan dalam pelayar masing-masing (localStorage),
  bukan di server. Tukar peranti = kemajuan baru.
- Tiada pangkalan data dikehendaki. MySQL (START-MYSQL.bat) hanya pilihan untuk kegunaan setempat.

## Pilihan B: demo segera dari laptop (tanpa akaun)

Berguna untuk rakaman 3 pengguna / pembentangan jika tidak sempat deploy.
1. Jalankan `node server.js` (atau START-LARAGON.bat).
2. Pasang cloudflared (Cloudflare Tunnel) dan jalankan: `cloudflared tunnel --url http://localhost:8080`
3. Ia beri pautan `https://....trycloudflare.com` yang boleh dibuka dari telefon di mana-mana.
   Pautan hanya hidup selagi laptop dan arahan itu berjalan.

## Pilihan C: Docker / Railway / Fly.io
Fail `Dockerfile` disediakan. Pelayan membaca pembolehubah `PORT` secara automatik.

## Senarai semak sebelum kongsi pautan
- [ ] `TEACHER_PASSWORD` ditetapkan (jangan biar kata laluan lalai)
- [ ] Cuba Hos Kuiz dari satu peranti dan Join dari telefon (guna pautan `/?pin=123456`)
- [ ] Buka laman sekali untuk "bangunkan" server sebelum kelas bermula
