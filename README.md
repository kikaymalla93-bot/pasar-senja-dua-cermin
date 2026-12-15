# Pasar Senja: Dua Cermin

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kikaymalla93-bot/pasar-senja-dua-cermin/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kikaymalla93-bot/pasar-senja-dua-cermin/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Game spot-the-difference orisinal di pasar terapung saat senja. Dua panel
gambar nyaris identik berdampingan - kios bergaris, tali lentera, perahu,
dermaga kayu, dan air berkilau - dengan tujuh perbedaan tersembunyi di
tiap level: lentera berubah warna, burung hilang, papan harga berganti
angka, kucing muncul di perahu, dan lainnya. Klik perbedaan pada gambar
A atau B untuk menandainya dengan lingkaran emas; penghitung besar di
tengah menunjukkan berapa yang masih bersembunyi.

An original spot-the-difference game at a floating market at dusk. Two
near-identical picture panels sit side by side - striped stalls, lantern
strings, boats, a wooden dock and shimmering water - with seven hidden
differences per level: a lantern changes colour, a bird vanishes, a price
sign changes its number, a cat appears on a boat, and more. Click a
difference on picture A or B to mark it with a golden ring; the big
counter in the middle shows how many still remain.

## Fitur / Features

- 5 level bertema dengan palet dan suasana sendiri: Pasar Senja, Taman
  Lentera (malam berbintang), Pelabuhan Fajar, Kebun Teh Pagi, dan
  Festival Kembang Api.
- 7 perbedaan per level, 35 total, tujuh jenis: warna berubah, benda
  hilang, benda muncul, angka papan berubah, ukuran berubah, pola
  berubah, dan benda bergeser.
- Semua gambar digambar prosedural di canvas: gradien langit, bukit,
  pohon, kilau air, pantulan matahari, kios buah, tali lentera menyala,
  perahu, orang-orang di dermaga, kembang api.
- Penanda lingkaran emas + centang hijau di kedua panel, partikel
  perayaan, lingkaran petunjuk berdenyut, guncangan layar saat salah.
- Penghitung "PERBEDAAN TERSISA" besar, deretan 7 penanda temuan,
  skor, kombo beruntun, nyawa hati, waktu mundur, bintang 1-3 per level.
- Salah klik: nyawa -1, waktu -5 detik, skor -40. Petunjuk terbatas
  (3 kali, -100 skor). Bonus level dan bonus sisa waktu.
- Suara WebAudio yang disintesis: lonceng ketemu yang naik mengikuti
  kombo, dengung salah, fanfare level, ambien air pelan. Tanpa file audio.
- Keyboard penuh: panah/WASD menggerakkan bidikan, Tab pindah panel,
  Enter menandai, H petunjuk, M suara, R ulang, Esc menu.

## Cara main / How to play

1. Bandingkan gambar A (kiri) dan gambar B (kanan).
2. Klik titik yang berbeda pada salah satu gambar.
3. Temukan ketujuh perbedaan sebelum waktu habis dan nyawa habis.
4. Selesaikan kelima level untuk menang.

## Kontrol / Controls

| Tombol | Fungsi |
| --- | --- |
| Klik mouse | tandai perbedaan pada gambar A atau B |
| Panah / WASD | gerakkan bidikan keyboard |
| Tab | pindah bidikan ke panel sebelah |
| Enter / Spasi | tandai titik bidikan |
| H | petunjuk (lingkaran berdenyut) |
| M | suara hidup/mati |
| R | ulang permainan |
| Esc | kembali ke menu |

## Menjalankan / Run it

Game adalah file statis murni tanpa build step dan tanpa permintaan jaringan.

```sh
node serve.ts
# buka http://localhost:8080
```

Menyerahkan entri (menyalin game/ + screenshots/ dan menulis dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot diambil dari render asli game dengan staging deterministik
`?shot=judul|main|lentera|menang&seed=1` (lihat shots.json).

## Struktur file / File layout

- `main.ts` - program penyerahan entri (Node 22, standard library saja)
- `serve.ts` - server statis lokal untuk memainkan game
- `vendor/makefun-game.ts` - library make.fun dari kit, tanpa diubah
- `game/index.html` - halaman game
- `game/src/config.js` - level, palet, dan daftar perbedaan
- `game/src/scene.js` - menggambar adegan pasar terapung prosedural
- `game/src/world.js` - keadaan dan aturan permainan
- `game/src/render.js` - HUD, panel, penanda, dan layar-layar
- `game/src/audio.js` - suara WebAudio yang disintesis
- `game/src/shots.js` - adegan staging screenshot deterministik
- `game/src/main.js` - masukan keyboard/mouse dan loop permainan
- `game/src/random.js` - generator acak ber-seed
- `screenshots/` - 4 screenshot render asli game (1280x800)
- `shots.json` - daftar adegan screenshot

Lisensi: MIT (lihat LICENSE).
