// Menggambar seluruh layar Pasar Senja: Dua Cermin di canvas 1280x800:
// dua panel gambar berdampingan, penanda emas pada perbedaan yang sudah
// ditemukan, penghitung sisa yang besar, HUD skor/nyawa/waktu/kombo,
// tombol petunjuk, dan layar judul/selesai/menang/kalah.

import { PANEL_W, PANEL_H, LEVELS } from './config.js';
import { drawScene } from './scene.js';
import { level, remaining, formatTime, totalStars } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const LAYOUT = {
  left: { x: 24, y: 122, w: 604, h: 374 },
  right: { x: 652, y: 122, w: 604, h: 374 },
};

export const BUTTONS = [
  { id: 'petunjuk', x: 24, y: 716, w: 210, h: 56, label: 'Petunjuk (H)' },
  { id: 'suara', x: 250, y: 716, w: 170, h: 56, label: 'Suara (M)' },
  { id: 'ulang', x: 436, y: 716, w: 190, h: 56, label: 'Ulang (R)' },
  { id: 'menu', x: 1046, y: 716, w: 210, h: 56, label: 'Menu (Esc)' },
];

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function panelPoint(panel, px, py) {
  return {
    x: panel.x + (px / PANEL_W) * panel.w,
    y: panel.y + (py / PANEL_H) * panel.h,
  };
}

export function toPanelCoords(vx, vy) {
  for (const [name, panel] of [['kiri', LAYOUT.left], ['kanan', LAYOUT.right]]) {
    if (vx >= panel.x && vx <= panel.x + panel.w && vy >= panel.y && vy <= panel.y + panel.h) {
      return {
        panel: name,
        x: ((vx - panel.x) / panel.w) * PANEL_W,
        y: ((vy - panel.y) / panel.h) * PANEL_H,
      };
    }
  }
  return null;
}

function drawMarker(ctx, cx, cy, r, time, pulse) {
  const pr = pulse ? r + Math.sin(time * 6) * 5 : r;
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,60,0.9)';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, pr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,230,0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, pr - 6, 0, Math.PI * 2);
  ctx.stroke();
  // centang kecil di atas lingkaran
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#2e8b57';
  ctx.beginPath();
  ctx.arc(cx + pr * 0.72, cy - pr * 0.72, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + pr * 0.72 - 6, cy - pr * 0.72);
  ctx.lineTo(cx + pr * 0.72 - 1.5, cy - pr * 0.72 + 5);
  ctx.lineTo(cx + pr * 0.72 + 7, cy - pr * 0.72 - 5.5);
  ctx.stroke();
  ctx.restore();
}

function drawPanels(ctx, world, time) {
  const lv = level(world);
  const shake = time < world.shakeUntil
    ? Math.sin(time * 90) * 5 * (world.shakeUntil - time)
    : 0;
  for (const [panel, side] of [[LAYOUT.left, 0], [LAYOUT.right, 1]]) {
    ctx.save();
    ctx.translate(shake, 0);
    // bingkai kayu
    rr(ctx, panel.x - 7, panel.y - 7, panel.w + 14, panel.h + 14, 16);
    ctx.fillStyle = '#3a2418';
    ctx.fill();
    ctx.strokeStyle = '#e8b34b';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawScene(ctx, panel.x, panel.y, panel.w, panel.h, lv, world.levelIndex, side, time);
    // label panel
    rr(ctx, panel.x + 12, panel.y + 10, 118, 34, 17);
    ctx.fillStyle = 'rgba(24,12,36,0.72)';
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(side === 0 ? 'GAMBAR A' : 'GAMBAR B', panel.x + 71, panel.y + 28);
    ctx.restore();
  }

  // penanda perbedaan yang ditemukan, di kedua panel
  const r = 40;
  for (const i of world.found) {
    const d = lv.diffs[i];
    for (const panel of [LAYOUT.left, LAYOUT.right]) {
      const p = panelPoint(panel, d.x, d.y);
      drawMarker(ctx, p.x, p.y, r, time, false);
    }
  }
  // lingkaran petunjuk berdenyut
  if (world.hintDiff >= 0) {
    const d = lv.diffs[world.hintDiff];
    for (const panel of [LAYOUT.left, LAYOUT.right]) {
      const p = panelPoint(panel, d.x, d.y);
      ctx.save();
      ctx.strokeStyle = 'rgba(122,232,201,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 52 + Math.sin(time * 7) * 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // efek klik terakhir
  for (const m of world.marks) {
    const age = time - m.born;
    for (const panel of [LAYOUT.left, LAYOUT.right]) {
      const p = panelPoint(panel, m.x, m.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age / 0.9);
      ctx.strokeStyle = m.ok ? '#7ae8c9' : '#ff5e5e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18 + age * 70, 0, Math.PI * 2);
      ctx.stroke();
      if (!m.ok) {
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - 15, p.y - 15);
        ctx.lineTo(p.x + 15, p.y + 15);
        ctx.moveTo(p.x + 15, p.y - 15);
        ctx.lineTo(p.x - 15, p.y + 15);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // partikel perayaan di panel kanan
  for (const p of world.particles) {
    const pt = panelPoint(LAYOUT.right, p.x, p.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (time - p.born) / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, p.r + 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // kursor keyboard
  if (world.screen === 'main' && world.cursor.visible) {
    const panel = world.cursor.panel === 0 ? LAYOUT.left : LAYOUT.right;
    const p = panelPoint(panel, world.cursor.x, world.cursor.y);
    ctx.save();
    ctx.strokeStyle = '#fff6e6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x - 34, p.y); ctx.lineTo(p.x - 14, p.y);
    ctx.moveTo(p.x + 14, p.y); ctx.lineTo(p.x + 34, p.y);
    ctx.moveTo(p.x, p.y - 34); ctx.lineTo(p.x, p.y - 14);
    ctx.moveTo(p.x, p.y + 14); ctx.lineTo(p.x, p.y + 34);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world, time) {
  const lv = level(world);
  // bilah atas
  const grad = ctx.createLinearGradient(0, 0, 0, 108);
  grad.addColorStop(0, '#241243');
  grad.addColorStop(1, '#3a1f5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 108);
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(0, 108, VIEW_W, 3);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Pasar Senja: Dua Cermin', 24, 36);
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(
    'Level ' + (world.levelIndex + 1) + '/' + LEVELS.length + ' - ' + lv.name + ' - ' + lv.place,
    24, 70);

  // penghitung sisa besar di tengah
  const sisa = remaining(world);
  rr(ctx, 512, 12, 256, 84, 16);
  ctx.fillStyle = sisa === 0 ? '#2e8b57' : '#17102e';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(String(sisa), 640, 44);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PERBEDAAN TERSISA', 640, 80);

  // skor, waktu, nyawa di kanan
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Skor ' + world.score, 1256, 34);
  const lowTime = world.timeLeft < 30 && world.screen === 'main';
  ctx.fillStyle = lowTime && Math.sin(time * 8) > 0 ? '#ff5e5e' : '#cbb8e8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Waktu ' + formatTime(world.timeLeft), 1256, 70);
  // nyawa sebagai hati
  for (let i = 0; i < 5; i++) {
    const hx = 1256 - i * 34;
    ctx.fillStyle = i < world.lives ? '#ff6b9e' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(hx, 98);
    ctx.bezierCurveTo(hx - 15, 84, hx - 7, 72, hx, 80);
    ctx.bezierCurveTo(hx + 7, 72, hx + 15, 84, hx, 98);
    ctx.fill();
  }
  if (world.combo >= 2) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Kombo x' + world.combo + '!', 24, 100 - 4);
  }
}

function drawBottom(ctx, world, time, muted) {
  ctx.fillStyle = '#1d1138';
  ctx.fillRect(0, 512, VIEW_W, VIEW_H - 512);
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(0, 512, VIEW_W, 3);

  // deretan penanda temuan: 7 lingkaran, terisi emas bila ketemu
  const lv = level(world);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(
    'Ditemukan ' + world.found.size + ' dari ' + lv.diffs.length +
    '  -  masih ada ' + remaining(world) + ' yang bersembunyi',
    640, 548);
  for (let i = 0; i < lv.diffs.length; i++) {
    const cx = 640 + (i - (lv.diffs.length - 1) / 2) * 74;
    const found = world.found.has(i);
    ctx.beginPath();
    ctx.arc(cx, 606, 27, 0, Math.PI * 2);
    ctx.fillStyle = found ? '#ffd166' : 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.strokeStyle = found ? '#fff6e6' : 'rgba(255,233,184,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = found ? '#5e3a10' : '#cbb8e8';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(found ? 'v' : '?', cx, 608);
  }

  // pesan permainan
  if (world.message && time < world.messageUntil) {
    ctx.fillStyle = '#7ae8c9';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(world.message, 640, 668);
  } else {
    ctx.fillStyle = '#9a86c4';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Klik perbedaan pada gambar A atau B. Panah/WASD + Enter juga bisa.', 640, 668);
  }

  // tombol
  for (const b of BUTTONS) {
    rr(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = '#3a1f5e';
    ctx.fill();
    ctx.strokeStyle = '#e8b34b';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 21px Georgia, serif';
    let label = b.label;
    if (b.id === 'petunjuk') label = 'Petunjuk x' + world.hints + ' (H)';
    if (b.id === 'suara') label = muted ? 'Suara: Mati (M)' : 'Suara: Hidup (M)';
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  // petunjuk level berikutnya / bintang terkumpul
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bintang: ' + totalStars(world) + ' / ' + LEVELS.length * 3, 836, 744);
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(14,8,32,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 290, 168, 700, 464, 26);
  const grad = ctx.createLinearGradient(0, 168, 0, 632);
  grad.addColorStop(0, '#2e1a52');
  grad.addColorStop(1, '#1d1138');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = accent || '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(title, 640, 248);
  ctx.fillStyle = '#fff6e6';
  ctx.font = '25px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 330 + i * 42));
}

function drawTitle(ctx, world, time) {
  // latar: dua panel pratinjau level pertama
  const lv = LEVELS[0];
  drawScene(ctx, LAYOUT.left.x, LAYOUT.left.y, LAYOUT.left.w, LAYOUT.left.h, lv, 0, 0, time);
  drawScene(ctx, LAYOUT.right.x, LAYOUT.right.y, LAYOUT.right.w, LAYOUT.right.h, lv, 0, 1, time);
  ctx.fillStyle = 'rgba(14,8,32,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 240, 96, 800, 608, 30);
  const grad = ctx.createLinearGradient(0, 96, 0, 704);
  grad.addColorStop(0, 'rgba(46,26,82,0.97)');
  grad.addColorStop(1, 'rgba(29,17,56,0.97)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Pasar Senja', 640, 186);
  ctx.fillStyle = '#ff9ec9';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Dua Cermin', 640, 246);
  ctx.fillStyle = '#fff6e6';
  ctx.font = '25px Georgia, serif';
  const lines = [
    'Dua gambar pasar terapung yang nyaris sama.',
    'Di tiap level ada 7 perbedaan yang bersembunyi:',
    'warna berubah, benda hilang, angka berganti, dan lainnya.',
    '',
    'Klik perbedaan pada gambar A atau B untuk menandainya.',
    'Salah klik mengurangi nyawa dan waktu. Petunjuk terbatas!',
    'Selesaikan 5 level: Pasar Senja sampai Festival Kembang Api.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 318 + i * 38));
  const pulse = 1 + Math.sin(time * 4) * 0.03;
  ctx.save();
  ctx.translate(640, 632);
  ctx.scale(pulse, pulse);
  rr(ctx, -190, -34, 380, 68, 34);
  ctx.fillStyle = '#c94f4f';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('MULAI BERMAIN', 0, 2);
  ctx.restore();
  ctx.fillStyle = '#9a86c4';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Klik tombol atau tekan Enter - H petunjuk - M suara - R ulang', 640, 676);
}

export function render(ctx, world, time, muted) {
  ctx.fillStyle = '#17102e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (world.screen === 'judul') {
    drawTitle(ctx, world, time);
    return;
  }
  drawHud(ctx, world, time);
  drawPanels(ctx, world, time);
  drawBottom(ctx, world, time, muted);

  if (world.screen === 'level-selesai') {
    const stars = world.levelStars[world.levelIndex] || 1;
    overlay(ctx, 'Level Selesai!', [
      level(world).name + ' bersih - semua 7 perbedaan ketemu!',
      'Bintang: ' + '*'.repeat(stars) + '  (dari 3)',
      'Bonus level +500, bonus waktu +' + (world.lastTimeBonus || 0),
      'Skor sekarang: ' + world.score,
      '',
      'Tekan Enter atau klik untuk level berikutnya:',
      LEVELS[world.levelIndex + 1].name,
    ]);
  } else if (world.screen === 'kalah') {
    overlay(ctx, 'Permainan Berakhir', [
      world.lives <= 0 ? 'Nyawa habis di ' + level(world).name + '.' : 'Waktu habis di ' + level(world).name + '.',
      'Perbedaan ditemukan: ' + world.totalFound,
      'Skor akhir: ' + world.score,
      'Kombo terbaik: x' + world.bestCombo,
      '',
      'Tekan Enter atau klik untuk mencoba lagi.',
    ], '#ff6b9e');
  } else if (world.screen === 'menang') {
    overlay(ctx, 'Kamu Menang!', [
      'Kelima level bersih - mata elang pasar senja!',
      'Total bintang: ' + totalStars(world) + ' dari ' + LEVELS.length * 3,
      'Perbedaan ditemukan: ' + world.totalFound + ' dari ' + LEVELS.length * 7,
      'Skor akhir: ' + world.score,
      'Kombo terbaik: x' + world.bestCombo + ', salah klik: ' + world.mistakes,
      '',
      'Tekan Enter atau klik untuk bermain lagi.',
    ], '#7ae8c9');
  }
}
