// Keadaan dan aturan Pasar Senja: Dua Cermin.
// Layar: 'judul' (menu), 'main' (mencari perbedaan), 'level-selesai',
// 'kalah', 'menang'. Klik pada salah satu panel diuji terhadap titik
// perbedaan level berjalan; yang benar diberi penanda, yang salah
// mengurangi nyawa dan skor serta memutus kombo.

import { LEVELS, DIFF_RADIUS, SCORE, START_LIVES, START_HINTS } from './config.js';

export function createWorld(seed) {
  return {
    seed: seed || 1,
    screen: 'judul',
    levelIndex: 0,
    found: new Set(),
    lives: START_LIVES,
    hints: START_HINTS,
    score: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    timeLeft: LEVELS[0].time,
    elapsed: 0,
    message: '',
    messageUntil: 0,
    hintDiff: -1,
    hintUntil: 0,
    marks: [], // {x, y, born, ok} efek klik
    particles: [],
    cursor: { x: 500, y: 310, panel: 0 },
    levelStars: [],
    totalFound: 0,
    shakeUntil: 0,
    startedAt: 0,
  };
}

export function level(world) {
  return LEVELS[world.levelIndex];
}

export function remaining(world) {
  return level(world).diffs.length - world.found.size;
}

export function startGame(world, now) {
  world.screen = 'main';
  world.levelIndex = 0;
  world.score = 0;
  world.lives = START_LIVES;
  world.hints = START_HINTS;
  world.combo = 0;
  world.bestCombo = 0;
  world.mistakes = 0;
  world.totalFound = 0;
  world.levelStars = [];
  world.startedAt = now;
  startLevel(world, 0, now);
}

export function startLevel(world, index, now) {
  world.levelIndex = index;
  world.found = new Set();
  world.timeLeft = LEVELS[index].time;
  world.combo = 0;
  world.hintDiff = -1;
  world.marks = [];
  world.particles = [];
  world.screen = 'main';
  say(world, LEVELS[index].name + ' - temukan 7 perbedaan!', now, 2.6);
}

export function say(world, text, now, seconds) {
  world.message = text;
  world.messageUntil = now + (seconds || 2.2);
}

function burst(world, x, y, now) {
  const cols = ['#ffd166', '#ff6b9e', '#7ae8c9', '#fff6e6', '#ffb347'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const sp = 60 + (i % 5) * 26;
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      born: now,
      life: 0.85,
      color: cols[i % cols.length],
      r: 3 + (i % 3),
    });
  }
}

// Menguji klik di ruang panel (x, y). Mengembalikan 'ketemu' | 'salah' |
// 'sudah' | null bila bukan layar main.
export function clickPanel(world, x, y, now, hooks) {
  if (world.screen !== 'main') return null;
  const diffs = level(world).diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(d.x - x, d.y - y);
    // perbedaan 'geser' bisa diklik di posisi kiri maupun kanan
    let alt = Infinity;
    if (d.kind === 'geser') alt = Math.hypot(d.x + 74 - x, d.y - y);
    const m = Math.min(dist, alt);
    if (m < bestDist) { bestDist = m; best = i; }
  });

  if (best >= 0 && bestDist <= DIFF_RADIUS) {
    if (world.found.has(best)) {
      say(world, 'Itu sudah ditemukan.', now, 1.4);
      return 'sudah';
    }
    world.found.add(best);
    world.totalFound += 1;
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    const gained = SCORE.found + (world.combo - 1) * SCORE.comboStep;
    world.score += gained;
    if (world.hintDiff === best) world.hintDiff = -1;
    world.marks.push({ x: diffs[best].x, y: diffs[best].y, born: now, ok: true });
    burst(world, diffs[best].x, diffs[best].y, now);
    say(world, 'Ketemu! ' + diffs[best].label + ' (+' + gained + ')', now, 2.2);
    if (hooks && hooks.onFound) hooks.onFound(world.combo);
    if (world.found.size >= diffs.length) finishLevel(world, now, hooks);
    return 'ketemu';
  }

  world.mistakes += 1;
  world.combo = 0;
  world.lives -= 1;
  world.score = Math.max(0, world.score - SCORE.missPenalty);
  world.timeLeft = Math.max(0, world.timeLeft - 5);
  world.shakeUntil = now + 0.32;
  world.marks.push({ x, y, born: now, ok: false });
  say(world, 'Bukan di situ. Nyawa -1, waktu -5 detik.', now, 2);
  if (hooks && hooks.onMiss) hooks.onMiss();
  if (world.lives <= 0) {
    world.screen = 'kalah';
    if (hooks && hooks.onGameOver) hooks.onGameOver();
  }
  return 'salah';
}

function finishLevel(world, now, hooks) {
  const timeBonus = Math.round(world.timeLeft) * SCORE.timeBonusPerSecond;
  world.score += SCORE.levelBonus + timeBonus;
  const stars = world.mistakes === 0 ? 3 : world.mistakes <= 3 ? 2 : 1;
  world.levelStars[world.levelIndex] = stars;
  world.lastTimeBonus = timeBonus;
  if (world.levelIndex >= LEVELS.length - 1) {
    world.screen = 'menang';
    if (hooks && hooks.onWin) hooks.onWin();
  } else {
    world.screen = 'level-selesai';
    if (hooks && hooks.onLevelClear) hooks.onLevelClear();
  }
}

export function nextLevel(world, now) {
  if (world.screen !== 'level-selesai') return;
  startLevel(world, world.levelIndex + 1, now);
}

export function useHint(world, now, hooks) {
  if (world.screen !== 'main') return false;
  if (world.hints <= 0) {
    say(world, 'Petunjuk habis.', now, 1.6);
    return false;
  }
  const diffs = level(world).diffs;
  const open = diffs.map((d, i) => i).filter((i) => !world.found.has(i));
  if (!open.length) return false;
  world.hints -= 1;
  world.score = Math.max(0, world.score - SCORE.hintCost);
  world.hintDiff = open[0];
  world.hintUntil = now + 3.2;
  say(world, 'Petunjuk: perhatikan lingkaran berdenyut (-' + SCORE.hintCost + ' skor).', now, 2.4);
  if (hooks && hooks.onHint) hooks.onHint();
  return true;
}

export function tick(world, dt, now, hooks) {
  world.elapsed += dt;
  world.marks = world.marks.filter((m) => now - m.born < 0.9);
  world.particles = world.particles.filter((p) => now - p.born < p.life);
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  if (world.hintDiff >= 0 && now > world.hintUntil) world.hintDiff = -1;
  if (world.screen === 'main') {
    world.timeLeft -= dt;
    if (world.timeLeft <= 0) {
      world.timeLeft = 0;
      world.screen = 'kalah';
      say(world, 'Waktu habis!', now, 3);
      if (hooks && hooks.onGameOver) hooks.onGameOver();
    }
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function totalStars(world) {
  return world.levelStars.reduce((a, b) => a + (b || 0), 0);
}
