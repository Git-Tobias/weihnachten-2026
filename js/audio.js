// Audio: Lautstärke/Stumm, Soundeffekte per WebAudio und eine Musikschleife.
// Musik: Ist MUSIC_FILE gesetzt (z. B. 'assets/audio/music.mp3'), wird die Datei geloopt.
// Sonst spielt ein Glockenspiel „O Tannenbaum“ (gemeinfrei), live erzeugt.
const MUSIC_FILE = null;
import { on } from './state.js';

const KEY = 'frostwinkel.settings';
export const settings = { volume: 0.6, muted: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
const persist = () => localStorage.setItem(KEY, JSON.stringify(settings));

let ctx, master, musicGain, sfxGain, started = false, musicEl = null;

export function start() {
  if (started) { ctx?.resume(); return; }
  started = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  musicGain = ctx.createGain();
  sfxGain = ctx.createGain();
  musicGain.gain.value = 0.32;
  sfxGain.gain.value = 0.7;
  musicGain.connect(master); sfxGain.connect(master); master.connect(ctx.destination);
  applyVolume();
  startMusic();
}

function applyVolume() {
  const v = settings.muted ? 0 : settings.volume;
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  if (musicEl) musicEl.volume = v * 0.5;
}
export function setVolume(v) { settings.volume = v; if (v > 0) settings.muted = false; persist(); applyVolume(); }
export function toggleMute() { settings.muted = !settings.muted; persist(); applyVolume(); }

// ── Musik ──
async function startMusic() {
  try {
    if (MUSIC_FILE) {
      musicEl = new Audio(MUSIC_FILE);
      musicEl.loop = true;
      applyVolume();
      await musicEl.play();
      return;
    }
  } catch { /* keine Datei → Synth */ }
  synthMusic();
}

const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
// O Tannenbaum (Volkslied, gemeinfrei) – [MIDI-Note, Schläge]
const A = [[67, 1], [72, .75], [72, .25], [72, 1.5], [74, .5], [76, .75], [76, .25], [76, 1.5], [76, .5], [74, .5], [76, .5], [77, 1], [71, 1], [74, 1], [72, 2]];
const B = [[79, .5], [79, .5], [76, .5], [81, 1.5], [79, .5], [79, .5], [77, .5], [77, 1.5], [77, .5], [77, .5], [74, .5], [79, 1.5], [77, .5], [77, .5], [76, .5], [76, 1.5]];
const SONG = [...A, [0, 1], ...A, [0, 1], ...B, ...A, [0, 4]];
const BASS = [48, 48, 43, 48, 48, 48, 43, 48, 43, 48, 43, 48, 48, 48, 43, 48, 48];

function bell(t, f, dur, gain = 0.18) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  g.connect(musicGain);
  [[1, 1], [2, 0.28], [3.01, 0.1], [4.2, 0.05]].forEach(([m, a]) => {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.frequency.value = f * m; og.gain.value = a;
    o.connect(og); og.connect(g);
    o.start(t); o.stop(t + dur + 0.05);
  });
}
function pad(t, f, dur) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.07, t + 0.4);
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(musicGain);
  [f, f * 1.5, f * 2].forEach((ff, i) => {
    const o = ctx.createOscillator();
    o.type = i ? 'sine' : 'triangle';
    o.frequency.value = ff;
    o.connect(g); o.start(t); o.stop(t + dur + 0.1);
  });
}

function synthMusic() {
  const beat = 60 / 84;
  let idx = 0, next = ctx.currentTime + 0.3, barT = next, bar = 0;
  setInterval(() => {
    while (next < ctx.currentTime + 0.4) {
      const [n, b] = SONG[idx];
      if (n) bell(next, mtof(n), Math.max(0.8, b * beat * 1.6));
      next += b * beat;
      idx = (idx + 1) % SONG.length;
    }
    while (barT < ctx.currentTime + 0.4) {
      pad(barT, mtof(BASS[bar % BASS.length]), beat * 3);
      barT += beat * 3; bar++;
    }
  }, 120);
}

// ── Soundeffekte ──
function tone(f, d, { type = 'sine', gain = 0.3, slide = 0, delay = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, { gain = 0.4, freq = 800, q = 1, delay = 0, sweep = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + d);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
}

export const sfx = {
  click: () => tone(880, 0.06, { slide: 0.7, gain: 0.15 }),
  type: () => tone(1100 + Math.random() * 300, 0.025, { type: 'triangle', gain: 0.04 }),
  nope: () => { tone(300, 0.12, { type: 'square', gain: 0.06 }); tone(220, 0.16, { type: 'square', gain: 0.06, delay: 0.12 }); },
  unlock: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, { gain: 0.15, delay: i * 0.08 })),
  note: () => { tone(988, 0.3, { gain: 0.12 }); tone(1319, 0.4, { gain: 0.12, delay: 0.1 }); },
  reward: () => {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.5, { gain: 0.14, delay: i * 0.07 }));
    [523, 659, 784].forEach((f) => tone(f, 1.6, { type: 'triangle', gain: 0.1, delay: 0.5 }));
  },
  whoosh: () => noise(1.2, { gain: 0.3, freq: 300, sweep: 2500, q: 0.8 }),
  sputter: () => { for (let i = 0; i < 6; i++) noise(0.08, { gain: 0.35, freq: 120 + Math.random() * 80, delay: i * 0.13 + Math.random() * 0.05 }); },
  crash: () => {
    noise(1.4, { gain: 0.9, freq: 400, sweep: 80, q: 0.5 });
    tone(90, 0.8, { gain: 0.6, slide: 0.4 });
    noise(0.6, { gain: 0.4, freq: 3000, delay: 0.1, q: 2 });
    [2093, 1760, 2349].forEach((f, i) => tone(f, 0.6, { gain: 0.05, delay: 0.4 + i * 0.15 }));
  },
};

on('sfx', (name) => sfx[name]?.());
