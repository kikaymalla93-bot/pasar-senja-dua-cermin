// Menggambar adegan pasar terapung secara prosedural di canvas.
// Adegan yang sama digambar dua kali (panel kiri dan kanan); pada panel
// kanan, tujuh perbedaan dari config.js diterapkan. Semua koordinat di
// ruang panel 1000x620 lalu diskalakan ke ukuran panel di layar.

import { PANEL_W, PANEL_H } from './config.js';
import { makeRandom, range } from './random.js';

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

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function lantern(ctx, x, y, r, color, glow) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3.2);
    g.addColorStop(0, 'rgba(255,190,90,0.5)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,20,20,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 14);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,20,0.55)';
  ctx.lineWidth = 1.6;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * f) + 2, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5e3421';
  ctx.fillRect(x - r * 0.34, y - r - 5, r * 0.68, 6);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 6);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 5);
  ctx.lineTo(x, y + r + 20);
  ctx.stroke();
  circle(ctx, x, y + r + 24, 4, '#e8b34b');
}

function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y);
  ctx.quadraticCurveTo(x - 8 * s, y - 13 * s, x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 13 * s, x + 20 * s, y);
  ctx.stroke();
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function stall(ctx, x, y, w, color, flipPattern, seed) {
  const rng = makeRandom(seed);
  // tiang
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 6, y, 9, 150);
  ctx.fillRect(x + w - 15, y, 9, 150);
  // meja
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(x - 8, y + 108, w + 16, 14);
  ctx.fillStyle = '#54382a';
  ctx.fillRect(x - 2, y + 122, w + 4, 34);
  // barang di meja: tumpukan buah dan keranjang
  const fruit = ['#e86a4e', '#ffb347', '#a8c95e', '#e84e7a', '#f4d35e'];
  for (let i = 0; i < 5; i++) {
    const fx = x + 24 + i * (w - 48) / 4;
    const c = fruit[(i + seed) % fruit.length];
    for (let j = 0; j < 6; j++) {
      circle(ctx, fx + range(rng, -16, 16), y + 100 - (j % 3) * 13, 10, c);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(fx - 4, y + 76, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // tenda bergaris
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 6);
  ctx.lineTo(x + w / 2, y - 58);
  ctx.lineTo(x + w + 22, y + 6);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,246,230,0.92)';
  const stripeW = 26;
  if (flipPattern) {
    for (let sx = x - 30; sx < x + w + 40; sx += stripeW * 2) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 10);
      ctx.lineTo(sx + stripeW, y + 10);
      ctx.lineTo(sx + stripeW + 42, y - 62);
      ctx.lineTo(sx + 42, y - 62);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    for (let sx = x - 30; sx < x + w + 40; sx += stripeW * 2) {
      ctx.fillRect(sx, y - 62, stripeW, 74);
    }
  }
  ctx.restore();
  // renda tenda
  ctx.fillStyle = color;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.arc(x - 14 + i * (w + 28) / 8, y + 8, 11, 0, Math.PI);
    ctx.fill();
  }
}

function boat(ctx, x, y, s, hull, sailColor, withSail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (withSail) {
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -118);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, -114);
    ctx.lineTo(4, -16);
    ctx.lineTo(64, -16);
    ctx.closePath();
    ctx.fillStyle = sailColor;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -104);
    ctx.lineTo(-4, -16);
    ctx.lineTo(-46, -16);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,246,230,0.9)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-88, 0);
  ctx.lineTo(92, 0);
  ctx.lineTo(62, 34);
  ctx.lineTo(-56, 34);
  ctx.closePath();
  ctx.fillStyle = hull;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-88, 0, 180, 7);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.arc(0, 17, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function person(ctx, x, y, s, color, hat) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-13, 44);
  ctx.quadraticCurveTo(-11, 4, 0, 2);
  ctx.quadraticCurveTo(11, 4, 13, 44);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 0, -9, 10.5, '#e8b48c');
  if (hat) {
    ctx.fillStyle = '#e8c96b';
    ctx.beginPath();
    ctx.ellipse(0, -15, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -18, 12, 8, 0, Math.PI, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2b1b2e';
    ctx.beginPath();
    ctx.arc(0, -12, 10.5, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

function signBoard(ctx, x, y, text, bg) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 4, y + 18, 8, 52);
  rr(ctx, x - 58, y - 30, 116, 52, 8);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 3);
}

function cat(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#33302e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 24, -13, 13, '#33302e');
  for (const dx of [15, 32]) {
    ctx.beginPath();
    ctx.moveTo(dx - 6, -22);
    ctx.lineTo(dx, -36);
    ctx.lineTo(dx + 7, -21);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#33302e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.quadraticCurveTo(-44, -22, -36, -40);
  ctx.stroke();
  circle(ctx, 20, -15, 2.6, '#ffd166');
  circle(ctx, 29, -15, 2.6, '#ffd166');
  ctx.restore();
}

function duck(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 24, -17, 12, '#f4ecd8');
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(33, -19);
  ctx.lineTo(50, -14);
  ctx.lineTo(33, -9);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 27, -20, 2.6, '#222');
  ctx.strokeStyle = 'rgba(120,90,40,0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-4, -2, 17, 9, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function chicken(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 19, -0.15, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 22, -19, 11, '#fff6e6');
  ctx.fillStyle = '#c94f4f';
  circle(ctx, 19, -31, 5.5, '#c94f4f');
  circle(ctx, 26, -32, 5.5, '#c94f4f');
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(31, -21);
  ctx.lineTo(45, -16);
  ctx.lineTo(31, -11);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 25, -21, 2.4, '#222');
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, 17); ctx.lineTo(-4, 32);
  ctx.moveTo(9, 17); ctx.lineTo(9, 32);
  ctx.stroke();
  ctx.restore();
}

function umbrella(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(0, 74);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 74, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,230,0.85)';
  for (const a of [1.22, 1.5, 1.78]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 74, a * Math.PI - 0.17, a * Math.PI + 0.17);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,40,30,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 74, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function firework(ctx, x, y, r, color, seed) {
  const rng = makeRandom(seed);
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + range(rng, -0.06, 0.06);
    const len = r * range(rng, 0.72, 1);
    ctx.strokeStyle = color;
    ctx.globalAlpha = range(rng, 0.55, 1);
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
    circle(ctx, x + Math.cos(a) * len, y + Math.sin(a) * len, 3.4, '#fff6e6');
  }
  ctx.globalAlpha = 1;
  circle(ctx, x, y, 6, '#fff6e6');
}

function bucket(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-24, -20);
  ctx.lineTo(24, -20);
  ctx.lineTo(18, 26);
  ctx.lineTo(-18, 26);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(-24, -20, 48, 8);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, -20, 23, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function balloon(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(-9, -13, 8, 14, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,230,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.quadraticCurveTo(8, 58, -2, 82);
  ctx.stroke();
  ctx.restore();
}

function kite(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(0.22);
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(30, 0);
  ctx.lineTo(0, 52);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(30, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,246,230,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.quadraticCurveTo(-16, 86, 4, 116);
  ctx.stroke();
  ctx.restore();
}

function lifeRing(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  circle(ctx, 0, 0, 30, '#fff6e6');
  ctx.fillStyle = '#c94f4f';
  for (const a of [0.4, 1.97, 3.54, 5.11]) {
    ctx.beginPath();
    ctx.arc(0, 0, 30, a, a + 0.78);
    ctx.arc(0, 0, 17, a + 0.78, a, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paperBoat(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath();
  ctx.moveTo(-42, 12);
  ctx.lineTo(42, 12);
  ctx.lineTo(24, 30);
  ctx.lineTo(-24, 30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(26, 12);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fillStyle = '#f0e2c9';
  ctx.fill();
  ctx.restore();
}

function fruitPile(ctx, x, y, s, color) {
  const rng = makeRandom(77);
  ctx.fillStyle = '#8b5e3e';
  ctx.beginPath();
  ctx.moveTo(x - 52 * s, y + 18 * s);
  ctx.lineTo(x + 52 * s, y + 18 * s);
  ctx.lineTo(x + 40 * s, y + 48 * s);
  ctx.lineTo(x - 40 * s, y + 48 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,25,0.7)';
  ctx.lineWidth = 2.4;
  for (const f of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x + f * 52 * s, y + 18 * s);
    ctx.lineTo(x + f * 40 * s, y + 48 * s);
    ctx.stroke();
  }
  const rows = [5, 4, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * 24 * s + range(rng, -2, 2);
      const fy = y + 8 * s - row * 19 * s;
      circle(ctx, fx, fy, 13 * s, color);
      circle(ctx, fx - 4 * s, fy - 4 * s, 3.6 * s, 'rgba(255,255,255,0.45)');
    }
  });
}

function banner(ctx, x, y, w, color, flip) {
  ctx.strokeStyle = 'rgba(60,40,30,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, y - 34);
  ctx.quadraticCurveTo(x, y - 16, x + w / 2 + 14, y - 34);
  ctx.stroke();
  const cols = flip
    ? ['#2e8b8b', '#fff6e6', '#c94f4f', '#fff6e6', '#e8b34b']
    : ['#c94f4f', '#fff6e6', '#e8b34b', '#fff6e6', '#2e8b8b'];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const fx = x - w / 2 + (i + 0.5) * (w / n);
    const fy = y - 30 + Math.sin((i + 0.5) / n * Math.PI) * 12;
    ctx.beginPath();
    ctx.moveTo(fx - w / n / 2 + 2, fy);
    ctx.lineTo(fx + w / n / 2 - 2, fy);
    ctx.lineTo(fx, fy + 34);
    ctx.closePath();
    ctx.fillStyle = cols[i % cols.length];
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
}

// Menggambar satu prop perbedaan. side 0 = panel kiri (asli),
// side 1 = panel kanan (berubah sesuai kind).
function drawDiffProp(ctx, level, diff, side, time) {
  const { x, y, kind, label } = diff;
  const right = side === 1;
  const bob = Math.sin(time * 1.6 + x * 0.01) * 3;

  if (label.includes('lentera merah')) {
    lantern(ctx, x, y + bob, 30, right ? '#3e7ac9' : '#d94f4f', true);
  } else if (label.includes('bulan')) {
    circle(ctx, x, y, 34, right ? '#ffd166' : '#f4ecd8');
    circle(ctx, x - 12, y - 8, 7, 'rgba(160,150,130,0.5)');
    circle(ctx, x + 10, y + 12, 5.5, 'rgba(160,150,130,0.5)');
  } else if (label.includes('layar')) {
    boat(ctx, x, y + 66, 0.92, '#7a4a30', right ? '#7a4a9e' : '#e86a4e', true);
  } else if (label.includes('payung berubah')) {
    umbrella(ctx, x, y, 0.95, right ? '#2e8b8b' : '#c94f6b');
  } else if (label.includes('kembang api berubah')) {
    firework(ctx, x, y, 66, right ? '#4ac9e8' : '#ff6b9e', 31);
  } else if (kind === 'hilang') {
    if (right) return;
    if (label.includes('burung')) { bird(ctx, x, y, 1.25, '#2b1b2e'); bird(ctx, x + 52, y + 22, 0.9, '#2b1b2e'); }
    else if (label.includes('lentera')) lantern(ctx, x, y + bob, 26, '#ffb347', true);
    else if (label.includes('awan')) cloud(ctx, x, y, 1.05, 'rgba(255,246,230,0.92)');
    else if (label.includes('layang')) kite(ctx, x, y, 1, '#e84e7a');
    else if (label.includes('ledakan')) firework(ctx, x, y, 48, '#ffd166', 47);
  } else if (kind === 'muncul') {
    if (!right) return;
    if (label.includes('kucing')) cat(ctx, x, y, 1.05);
    else if (label.includes('bebek')) duck(ctx, x, y + bob * 0.5, 1);
    else if (label.includes('pelampung')) lifeRing(ctx, x, y + bob * 0.5, 1);
    else if (label.includes('ayam')) chicken(ctx, x, y, 1);
    else if (label.includes('perahu kertas')) paperBoat(ctx, x, y + bob * 0.5, 1);
  } else if (kind === 'angka') {
    const texts = {
      'papan harga berubah': ['15rb', '25rb'],
      'nomor kios berubah': ['No. 7', 'No. 9'],
      'nomor dermaga berubah': ['Dermaga 3', 'Dermaga 8'],
      'papan timbangan berubah': ['2 kg', '5 kg'],
      'papan festival berubah': ['2026', '2027'],
    };
    const pair = texts[label] || ['7', '9'];
    signBoard(ctx, x, y, right ? pair[1] : pair[0], level.stalls[0]);
  } else if (kind === 'ukuran') {
    const s = right ? 1.45 : 0.95;
    if (label.includes('payung')) umbrella(ctx, x, y, s, '#e0a458');
    else if (label.includes('lentera raksasa')) lantern(ctx, x, y, 30 * s, '#ff8b5e', true);
    else if (label.includes('keranjang')) fruitPile(ctx, x, y, s, '#7ab58b');
    else if (label.includes('peti')) fruitPile(ctx, x, y, s, '#c9d6e8');
    else fruitPile(ctx, x, y, s, '#f28b3e');
  } else if (kind === 'pola') {
    if (label.includes('garis tenda')) stall(ctx, x - 105, y - 6, 210, level.stalls[1], right, 5);
    else if (label.includes('atap kios')) stall(ctx, x - 100, y - 4, 200, level.stalls[2], right, 9);
    else banner(ctx, x, y, 190, level.accent, right);
  } else if (kind === 'geser') {
    const dx = right ? 74 : 0;
    if (label.includes('ember')) bucket(ctx, x + dx, y, 1, '#3e7ac9');
    else if (label.includes('tong')) bucket(ctx, x + dx, y, 1.15, '#8b5e3e');
    else if (label.includes('balon')) balloon(ctx, x + dx, y + bob, 1, '#ff6b9e');
    else if (label.includes('bendera')) banner(ctx, x + dx, y, 150, level.accent, false);
    else {
      // bintang jatuh
      ctx.strokeStyle = '#fff6e6';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + dx - 44, y - 26);
      ctx.lineTo(x + dx, y);
      ctx.stroke();
      circle(ctx, x + dx, y, 6, '#fff6e6');
    }
  }
}

export function drawScene(ctx, ox, oy, w, h, level, levelIndex, side, time) {
  const sx = w / PANEL_W;
  const sy = h / PANEL_H;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, w, h);
  ctx.clip();
  ctx.translate(ox, oy);
  ctx.scale(sx, sy);
  const rng = makeRandom(1000 + levelIndex * 131);

  // langit
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H * 0.72);
  level.sky.forEach((c, i) => sky.addColorStop(i / (level.sky.length - 1), c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // bintang untuk level malam
  if (levelIndex === 1 || levelIndex === 4) {
    for (let i = 0; i < 90; i++) {
      const x = rng() * PANEL_W;
      const y = rng() * 300;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + i));
      ctx.globalAlpha = tw * 0.9;
      circle(ctx, x, y, range(rng, 1.1, 2.6), '#fff6e6');
    }
    ctx.globalAlpha = 1;
  }

  // matahari / bulan utama (bukan prop perbedaan kecuali level 2)
  if (levelIndex !== 1) {
    const sunX = 500;
    const sunY = PANEL_H * level.sunY;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
    glow.addColorStop(0, 'rgba(255,220,150,0.75)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    circle(ctx, sunX, sunY, levelIndex === 4 ? 30 : 52, level.sun);
  }

  // kembang api latar level festival
  if (levelIndex === 4) {
    firework(ctx, 130, 105, 58, '#ffd166', 11);
    firework(ctx, 880, 150, 72, '#7ae8c9', 23);
    firework(ctx, 500, 70, 44, '#ff9ec9', 37);
  }

  // awan
  cloud(ctx, 170, 92, 1.15, 'rgba(255,240,225,0.55)');
  cloud(ctx, 760, 70, 0.9, 'rgba(255,240,225,0.45)');
  cloud(ctx, 470, 130, 0.75, 'rgba(255,240,225,0.35)');

  // burung latar
  bird(ctx, 300, 120, 0.85, 'rgba(43,27,46,0.75)');
  bird(ctx, 360, 150, 0.65, 'rgba(43,27,46,0.65)');
  bird(ctx, 660, 105, 0.75, 'rgba(43,27,46,0.7)');

  // bukit jauh dan dekat
  ctx.fillStyle = level.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(180, 268, 380, 360);
  ctx.quadraticCurveTo(560, 438, 740, 330);
  ctx.quadraticCurveTo(900, 248, 1000, 350);
  ctx.lineTo(1000, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = level.hill;
  ctx.beginPath();
  ctx.moveTo(0, 448);
  ctx.quadraticCurveTo(240, 356, 470, 430);
  ctx.quadraticCurveTo(720, 500, 1000, 408);
  ctx.lineTo(1000, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  // pohon di bukit
  for (let i = 0; i < 26; i++) {
    const x = rng() * PANEL_W;
    const y = 392 + rng() * 62;
    ctx.fillStyle = 'rgba(20,40,30,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x - 11, y);
    ctx.closePath();
    ctx.fill();
  }

  // air
  const water = ctx.createLinearGradient(0, 462, 0, PANEL_H);
  water.addColorStop(0, level.water[0]);
  water.addColorStop(1, level.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, 462, PANEL_W, PANEL_H - 462);
  // kilau air
  for (let i = 0; i < 64; i++) {
    const x = rng() * PANEL_W;
    const y = 472 + rng() * 138;
    const len = range(rng, 14, 54);
    const shimmer = 0.14 + 0.2 * Math.abs(Math.sin(time * 2 + i * 1.7));
    ctx.strokeStyle = `rgba(255,214,150,${shimmer.toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  // pantulan matahari
  ctx.fillStyle = 'rgba(255,205,120,0.2)';
  ctx.beginPath();
  ctx.ellipse(500, 540, 90, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  // dermaga kayu
  ctx.fillStyle = '#5e4030';
  ctx.fillRect(0, 446, PANEL_W, 26);
  ctx.fillStyle = '#6f4c38';
  for (let x = 0; x < PANEL_W; x += 62) ctx.fillRect(x + 3, 446, 56, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 468, PANEL_W, 5);
  for (const px of [70, 330, 610, 880]) {
    ctx.fillStyle = '#4a3226';
    ctx.fillRect(px, 466, 16, 66);
  }

  // kios-kios utama (yang bukan prop pola digambar tetap)
  stall(ctx, 56, 300, 196, level.stalls[0], false, 3);
  stall(ctx, 402, 292, 196, level.stalls[1], false, 7);
  stall(ctx, 748, 300, 196, level.stalls[2], false, 13);

  // tali lentera melengkung di atas pasar
  for (const [y0, sag] of [[196, 54], [150, 44]]) {
    ctx.strokeStyle = 'rgba(40,24,30,0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(500, y0 + sag * 2, 1010, y0 - 12);
    ctx.stroke();
    const cols = ['#ffb347', '#ff6b9e', '#7ae8c9', '#ffd166', '#ff8b5e'];
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const x = -10 + t * 1020;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 12);
      lantern(ctx, x, y + 30 + Math.sin(time * 1.8 + i) * 2.5, 17, cols[i % cols.length], true);
    }
  }

  // perahu latar
  boat(ctx, 180, 548, 0.78, '#8b4a30', '#f4ecd8', false);
  boat(ctx, 820, 562, 0.86, '#33506b', '#f4ecd8', false);
  // muatan perahu
  fruitPile(ctx, 150, 512, 0.62, '#e86a4e');
  fruitPile(ctx, 852, 524, 0.66, '#a8c95e');

  // orang-orang di dermaga
  person(ctx, 300, 398, 0.95, '#7a2e5e', true);
  person(ctx, 352, 404, 0.85, '#2e6b8b', false);
  person(ctx, 655, 400, 0.92, '#c9762e', true);
  person(ctx, 705, 406, 0.8, '#4a7a4a', false);
  person(ctx, 955, 402, 0.88, '#5e4a9e', true);

  // peti dan keranjang di dermaga
  fruitPile(ctx, 452, 414, 0.7, '#f4d35e');
  fruitPile(ctx, 560, 418, 0.64, '#e84e7a');

  // prop perbedaan di atas semuanya
  for (const diff of level.diffs) drawDiffProp(ctx, level, diff, side, time);

  // vinyet lembut
  const vin = ctx.createRadialGradient(500, 300, 320, 500, 310, 760);
  vin.addColorStop(0, 'rgba(0,0,0,0)');
  vin.addColorStop(1, 'rgba(10,6,24,0.28)');
  ctx.fillStyle = vin;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  ctx.restore();
}
