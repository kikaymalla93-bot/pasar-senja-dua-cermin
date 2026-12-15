// Suara WebAudio yang disintesis penuh: tidak ada file audio.
// Bunyi: klik, ketemu perbedaan (lonceng naik), salah (dengung rendah),
// petunjuk (denting), level selesai (fanfare kecil), kalah, dan ambien
// air pelan yang dibuat dari noise terfilter.

let ctx = null;
let muted = false;
let ambience = null;

export function setMuted(value) {
  muted = value;
  if (ambience) ambience.gain.gain.value = muted ? 0 : 0.035;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, vol, when, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfxClick() {
  tone(620, 0.07, 'triangle', 0.08);
}

export function sfxFound(combo) {
  const base = 660 + Math.min(combo || 0, 6) * 60;
  tone(base, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.22, 'sine', 0.13, 0.07);
  tone(base * 2, 0.3, 'triangle', 0.08, 0.14);
}

export function sfxMiss() {
  tone(180, 0.22, 'sawtooth', 0.06, 0, 120);
}

export function sfxHint() {
  tone(1180, 0.14, 'sine', 0.1);
  tone(1560, 0.2, 'sine', 0.08, 0.09);
}

export function sfxLevelClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.11));
  tone(1318, 0.5, 'sine', 0.1, 0.46);
}

export function sfxGameOver() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.11, i * 0.16));
}

export function sfxWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
    tone(f, 0.34, 'triangle', 0.13, i * 0.13));
}

export function startAmbience() {
  const ac = ensure();
  if (!ac || ambience) return;
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  lfo.start();
  ambience = { src, gain };
}
