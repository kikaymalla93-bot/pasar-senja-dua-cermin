// Adegan staging deterministik untuk screenshot (?shot=...&seed=1).
// Setiap adegan menyiapkan keadaan permainan yang tetap agar screenshot
// selalu menunjukkan hal yang sama: judul, bermain dengan beberapa
// penanda dan sisa perbedaan, level lanjut, dan layar menang.

import { startGame, startLevel, clickPanel } from './world.js';

export function applyShot(world, name, now) {
  if (name === 'judul') {
    world.screen = 'judul';
    return;
  }
  startGame(world, now);
  if (name === 'main') {
    // tiga perbedaan sudah ketemu, empat masih bersembunyi
    for (const i of [0, 2, 4]) {
      const d = [{ x: 150, y: 150 }, { x: 835, y: 120 }, { x: 500, y: 248 },
        { x: 255, y: 430 }, { x: 720, y: 470 }][i];
      clickPanel(world, d.x, d.y, now, null);
    }
    world.timeLeft = 187;
    world.message = 'Ketemu! kucing muncul di perahu (+200)';
    world.messageUntil = now + 99;
    return;
  }
  if (name === 'lentera') {
    startLevel(world, 1, now);
    world.score = 1450;
    world.levelStars[0] = 3;
    const pts = [{ x: 880, y: 95 }, { x: 150, y: 380 }, { x: 640, y: 430 }, { x: 470, y: 540 }];
    for (const p of pts) clickPanel(world, p.x, p.y, now, null);
    world.timeLeft = 142;
    world.message = 'Ketemu! bebek muncul di air (+225)';
    world.messageUntil = now + 99;
    return;
  }
  if (name === 'menang') {
    world.levelIndex = 4;
    world.found = new Set([0, 1, 2, 3, 4, 5, 6]);
    world.levelStars = [3, 3, 2, 3, 3];
    world.totalFound = 35;
    world.score = 8940;
    world.bestCombo = 7;
    world.mistakes = 2;
    world.timeLeft = 96;
    world.screen = 'menang';
  }
}
