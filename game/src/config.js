// Pasar Senja: Dua Cermin - konfigurasi level, palet, dan perbedaan.
// Setiap level adalah adegan pasar terapung yang digambar prosedural dua
// kali (panel kiri dan kanan). Tujuh perbedaan per level didefinisikan di
// sini sebagai titik-titik di ruang panel ternormalisasi 1000x620; cara
// menggambar tiap jenis perbedaan ada di scene.js.
//
// Jenis perbedaan:
//   warna   - benda yang sama, warna berbeda di panel kanan
//   hilang  - benda ada di kiri, tidak ada di kanan
//   muncul  - benda hanya ada di kanan
//   angka   - papan angka berubah
//   ukuran  - benda membesar/mengecil
//   geser   - benda berpindah tempat
//   pola    - pola garis pada tenda berubah arah

export const PANEL_W = 1000;
export const PANEL_H = 620;
export const DIFF_RADIUS = 58;

export const LEVELS = [
  {
    name: 'Pasar Senja',
    place: 'Dermaga Lentera, jam enam sore',
    time: 240,
    sky: ['#2b1b4d', '#7a2e5e', '#e86a4e', '#ffc46b'],
    water: ['#3a2a63', '#1d1440'],
    hill: '#4a2c5e',
    hillFar: '#6b3a63',
    sun: '#ffd98a',
    sunY: 0.52,
    accent: '#ffb347',
    stalls: ['#c94f4f', '#2e8b8b', '#e0a458'],
    diffs: [
      { x: 150, y: 150, kind: 'warna', label: 'lentera merah menjadi biru' },
      { x: 835, y: 120, kind: 'hilang', label: 'burung camar hilang' },
      { x: 500, y: 248, kind: 'angka', label: 'papan harga berubah' },
      { x: 255, y: 430, kind: 'ukuran', label: 'tumpukan jeruk membesar' },
      { x: 720, y: 470, kind: 'muncul', label: 'kucing muncul di perahu' },
      { x: 620, y: 205, kind: 'pola', label: 'garis tenda berubah arah' },
      { x: 90, y: 540, kind: 'geser', label: 'ember berpindah tempat' },
    ],
  },
  {
    name: 'Taman Lentera',
    place: 'Taman sungai, malam festival',
    time: 225,
    sky: ['#0b1030', '#1d2a5e', '#3a4a8b', '#7a6bb5'],
    water: ['#16204d', '#0a0f2e'],
    hill: '#1c2450',
    hillFar: '#2c3568',
    sun: '#f4ecd8',
    sunY: 0.2,
    accent: '#ffd166',
    stalls: ['#7a4a9e', '#2e7a6b', '#c95e7a'],
    diffs: [
      { x: 880, y: 95, kind: 'warna', label: 'bulan berubah warna' },
      { x: 330, y: 180, kind: 'hilang', label: 'lentera gantung hilang' },
      { x: 150, y: 380, kind: 'angka', label: 'nomor kios berubah' },
      { x: 640, y: 430, kind: 'ukuran', label: 'payung membesar' },
      { x: 470, y: 540, kind: 'muncul', label: 'bebek muncul di air' },
      { x: 770, y: 300, kind: 'pola', label: 'bendera berubah pola' },
      { x: 540, y: 130, kind: 'geser', label: 'bintang jatuh bergeser' },
    ],
  },
  {
    name: 'Pelabuhan Fajar',
    place: 'Pelabuhan tua, sebelum matahari naik',
    time: 210,
    sky: ['#27436b', '#4a7aa8', '#e8a87c', '#ffe3b3'],
    water: ['#2e5e7a', '#173a52'],
    hill: '#33506b',
    hillFar: '#5e7f96',
    sun: '#fff3c9',
    sunY: 0.42,
    accent: '#ff9e5e',
    stalls: ['#3e7a8b', '#c9764f', '#5e8b4a'],
    diffs: [
      { x: 210, y: 260, kind: 'warna', label: 'layar perahu berubah warna' },
      { x: 690, y: 150, kind: 'hilang', label: 'awan kecil hilang' },
      { x: 845, y: 395, kind: 'angka', label: 'nomor dermaga berubah' },
      { x: 420, y: 480, kind: 'ukuran', label: 'peti ikan membesar' },
      { x: 120, y: 520, kind: 'muncul', label: 'pelampung muncul' },
      { x: 560, y: 320, kind: 'pola', label: 'atap kios berubah pola' },
      { x: 930, y: 540, kind: 'geser', label: 'tong bergeser' },
    ],
  },
  {
    name: 'Kebun Teh Pagi',
    place: 'Pasar di kaki bukit teh',
    time: 195,
    sky: ['#7ab5c9', '#a8d3c9', '#e8f0c9', '#fff6d8'],
    water: ['#5e9e8b', '#2e6b5e'],
    hill: '#4a8b5e',
    hillFar: '#7ab58b',
    sun: '#fff8d8',
    sunY: 0.26,
    accent: '#e8864e',
    stalls: ['#8b5e3e', '#c94f6b', '#4a7ab5'],
    diffs: [
      { x: 760, y: 210, kind: 'warna', label: 'payung berubah warna' },
      { x: 180, y: 140, kind: 'hilang', label: 'layang-layang hilang' },
      { x: 380, y: 350, kind: 'angka', label: 'papan timbangan berubah' },
      { x: 880, y: 470, kind: 'ukuran', label: 'keranjang teh membesar' },
      { x: 590, y: 545, kind: 'muncul', label: 'ayam muncul' },
      { x: 260, y: 470, kind: 'pola', label: 'tikar berubah pola' },
      { x: 500, y: 180, kind: 'geser', label: 'bendera bergeser' },
    ],
  },
  {
    name: 'Festival Kembang Api',
    place: 'Malam penutup, langit menyala',
    time: 180,
    sky: ['#12082b', '#2b1450', '#4a1f63', '#7a2e5e'],
    water: ['#241243', '#100826'],
    hill: '#2b1b4d',
    hillFar: '#452a63',
    sun: '#ffe9b8',
    sunY: 0.16,
    accent: '#ff6b9e',
    stalls: ['#c94f7a', '#4a6bc9', '#e0a458'],
    diffs: [
      { x: 300, y: 110, kind: 'warna', label: 'kembang api berubah warna' },
      { x: 620, y: 90, kind: 'hilang', label: 'ledakan kecil hilang' },
      { x: 500, y: 420, kind: 'angka', label: 'papan festival berubah' },
      { x: 150, y: 470, kind: 'ukuran', label: 'lentera raksasa membesar' },
      { x: 850, y: 520, kind: 'muncul', label: 'perahu kertas muncul' },
      { x: 720, y: 330, kind: 'pola', label: 'spanduk berubah pola' },
      { x: 90, y: 250, kind: 'geser', label: 'balon bergeser' },
    ],
  },
];

export const SCORE = {
  found: 150,
  comboStep: 25,
  missPenalty: 40,
  hintCost: 100,
  timeBonusPerSecond: 2,
  levelBonus: 500,
};

export const START_LIVES = 5;
export const START_HINTS = 3;
