// Pasar Senja: Dua Cermin - masukan keyboard/mouse dan loop permainan.
// Canvas 1280x800 diskalakan ke jendela; klik dipetakan kembali ke
// koordinat tampilan lalu ke ruang panel oleh render.toPanelCoords.

import { createWorld, startGame, nextLevel, clickPanel, useHint, tick } from './world.js';
import { render, toPanelCoords, BUTTONS, VIEW_W, VIEW_H } from './render.js';
import { applyShot } from './shots.js';
import {
  sfxClick, sfxFound, sfxMiss, sfxHint, sfxLevelClear, sfxGameOver, sfxWin,
  startAmbience, setMuted, isMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const world = createWorld(seed);
world.cursor.visible = false;

const hooks = {
  onFound: (combo) => sfxFound(combo),
  onMiss: () => sfxMiss(),
  onHint: () => sfxHint(),
  onLevelClear: () => sfxLevelClear(),
  onGameOver: () => sfxGameOver(),
  onWin: () => sfxWin(),
};

let startStamp = performance.now() / 1000;
function now() {
  return performance.now() / 1000 - startStamp;
}

if (shot) {
  applyShot(world, shot, 10);
  startStamp = performance.now() / 1000 - 10;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function viewScale() {
  const s = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  return {
    s,
    ox: (canvas.width - VIEW_W * s) / 2,
    oy: (canvas.height - VIEW_H * s) / 2,
  };
}

function toView(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  const { s, ox, oy } = viewScale();
  return { x: (px - ox) / s, y: (py - oy) / s };
}

function announce() {
  const sisa = 7 - world.found.size;
  status.textContent =
    'Level ' + (world.levelIndex + 1) + ', ditemukan ' + world.found.size +
    ' dari 7, tersisa ' + sisa + ', skor ' + world.score +
    ', nyawa ' + world.lives + '.';
}

function pressButton(id) {
  sfxClick();
  startAmbience();
  if (id === 'petunjuk') useHint(world, now(), hooks);
  else if (id === 'suara') setMuted(!isMuted());
  else if (id === 'ulang') startGame(world, now());
  else if (id === 'menu') world.screen = 'judul';
  announce();
}

canvas.addEventListener('pointerdown', (ev) => {
  const v = toView(ev.clientX, ev.clientY);
  startAmbience();
  if (world.screen === 'judul') {
    if (v.x >= 450 && v.x <= 830 && v.y >= 598 && v.y <= 666) {
      sfxClick();
      startGame(world, now());
      announce();
    }
    return;
  }
  if (world.screen === 'level-selesai') {
    sfxClick();
    nextLevel(world, now());
    announce();
    return;
  }
  if (world.screen === 'kalah' || world.screen === 'menang') {
    sfxClick();
    startGame(world, now());
    announce();
    return;
  }
  for (const b of BUTTONS) {
    if (v.x >= b.x && v.x <= b.x + b.w && v.y >= b.y && v.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  const p = toPanelCoords(v.x, v.y);
  if (p) {
    world.cursor.visible = false;
    clickPanel(world, p.x, p.y, now(), hooks);
    announce();
  }
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  startAmbience();
  if (world.screen === 'judul') {
    if (key === 'enter' || key === ' ') {
      ev.preventDefault();
      sfxClick();
      startGame(world, now());
      announce();
    }
    return;
  }
  if (world.screen === 'level-selesai') {
    if (key === 'enter' || key === ' ') { nextLevel(world, now()); announce(); }
    return;
  }
  if (world.screen === 'kalah' || world.screen === 'menang') {
    if (key === 'enter' || key === ' ' || key === 'r') { startGame(world, now()); announce(); }
    return;
  }
  const step = ev.shiftKey ? 14 : 42;
  const cur = world.cursor;
  if (key === 'arrowleft' || key === 'a') { cur.x = Math.max(0, cur.x - step); cur.visible = true; }
  else if (key === 'arrowright' || key === 'd') { cur.x = Math.min(1000, cur.x + step); cur.visible = true; }
  else if (key === 'arrowup' || key === 'w') { cur.y = Math.max(0, cur.y - step); cur.visible = true; }
  else if (key === 'arrowdown' || key === 's') { cur.y = Math.min(620, cur.y + step); cur.visible = true; }
  else if (key === 'tab') {
    ev.preventDefault();
    cur.panel = cur.panel === 0 ? 1 : 0;
    cur.visible = true;
  } else if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    cur.visible = true;
    clickPanel(world, cur.x, cur.y, now(), hooks);
    announce();
  } else if (key === 'h') pressButton('petunjuk');
  else if (key === 'm') pressButton('suara');
  else if (key === 'r') pressButton('ulang');
  else if (key === 'escape') pressButton('menu');
  if (key.startsWith('arrow')) ev.preventDefault();
});

let last = performance.now() / 1000;
function frame() {
  const t = performance.now() / 1000;
  const dt = Math.min(0.05, t - last);
  last = t;
  if (!shot) tick(world, dt, now(), hooks);
  const { s, ox, oy } = viewScale();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#100826';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(s, 0, 0, s, ox, oy);
  render(ctx, world, now(), isMuted());
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
