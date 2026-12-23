// Audio: Lautstärke/Stumm, Soundeffekte per WebAudio und die Musik-Playlist (js/music.js).
import { on, emit } from './state.js';
import { createPlayer } from './music.js';

const KEY = 'frostwinkel.settings';
// music = Lautstärke der Lieder, sfx = Soundeffekte und Minispiel-Töne, amb = Ortsgeräusche (je 0–1).
// Alte Spielstände hatten nur „volume“. Ortsgeräusche stehen von Haus aus leise (Tobi).
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
export const settings = { music: saved.music ?? saved.volume ?? 0.6, sfx: saved.sfx ?? 0.8, amb: saved.amb ?? 0.35, muted: !!saved.muted };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* voll/privat */ } };

let ctx, master, musicGain, sfxGain, ambGain, started = false, player = null;

export function start() {
  if (started) { ctx?.resume(); return; }
  started = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  musicGain = ctx.createGain();
  sfxGain = ctx.createGain();
  master.gain.value = settings.muted ? 0 : 1;
  musicGain.gain.value = settings.music * MUSIC * level;
  sfxGain.gain.value = settings.sfx * SFX;
  ambGain = ctx.createGain();
  ambGain.gain.value = settings.amb * AMB;
  musicGain.connect(master); sfxGain.connect(master); ambGain.connect(master); master.connect(ctx.destination);
  player = createPlayer(ctx, musicGain, {
    onSong: (title) => emit('song', title),
    getVolume: fileVolume,
  });
  applyVolume();
  player.start();
  emit('audiostart', { ctx, out: ambGain }); // js/ambient.js hängt hier die Ortsgeräusche an
}

// Nach Standby oder Wechsel der Lautsprecher (z. B. HDMI) hält der Browser den Ton an: beim Zurückkommen und beim nächsten Klick weiter
const wake = () => { if (ctx && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {}); };
document.addEventListener('visibilitychange', wake);
window.addEventListener('pointerdown', wake);

let ducked = false, level = 1;
// Musik-Grundpegel; level < 1 = etwas leiser unter den Ortsgeräuschen (js/ambient.js), die einen eigenen Regler haben
const MUSIC = 0.32, MUSIC_DUCKED = 0.04, SFX = 0.7, AMB = 1;
const fileVolume = () => (settings.muted ? 0 : settings.music * (ducked ? 0.08 : 0.5 * level));
function applyVolume(slow = false) {
  if (!ctx) return;
  const t = ctx.currentTime, k = slow ? 0.3 : 0.05;
  master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.05);
  musicGain.gain.setTargetAtTime(settings.music * (ducked ? MUSIC_DUCKED : MUSIC * level), t, k);
  sfxGain.gain.setTargetAtTime(settings.sfx * SFX, t, 0.05);
  ambGain.gain.setTargetAtTime(settings.amb * AMB * (ducked ? 0.3 : 1), t, k);
  player?.setFileVolume(fileVolume());
}
/** Musik-Pegel relativ (1 = voll, z. B. 0.45 = leise unter den Ortsgeräuschen), weich überblendet */
export function setMusicLevel(v) { if (v === level) return; level = v; applyVolume(true); }
/** kind: 'music', 'sfx' oder 'amb', v: 0–1 */
export function setVolume(kind, v) { settings[kind] = v; if (v > 0) settings.muted = false; persist(); applyVolume(); }
export function toggleMute() { settings.muted = !settings.muted; persist(); applyVolume(); }
export function nextSong() { player?.next(); }
export const currentSong = () => player?.current() || '';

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

// ── Instrumente für Minispiele (Gitarre, Summen, Glocken) ──
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 };
/** 'Bb4' / 'F#3' / 'E5' → MIDI-Nummer */
export function midi(name) {
  const m = String(name).match(/^([A-H])([#b]?)(-?\d)$/);
  return m ? 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : null;
}

/** Gezupfte Saite (Karplus-Strong). m = MIDI-Nummer, delay in Sekunden. */
export function pluck(m, { delay = 0, gain = 0.35, len = 1.6 } = {}) {
  if (!ctx) return;
  const f = mtof(m), sr = ctx.sampleRate, n = Math.floor(sr * len);
  const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const p = Math.max(2, Math.round(sr / f));
  for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1;
  for (let i = p; i < n; i++) d[i] = 0.497 * (d[i - p] + d[i - p + 1]);
  const s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 3200;
  s.buffer = buf; g.gain.value = gain;
  s.connect(lp); lp.connect(g); g.connect(sfxGain); s.start(ctx.currentTime + delay);
}
/** Akkord anschlagen: Liste von MIDI-Nummern, tief nach hoch */
export const strum = (notes, delay = 0) => notes.forEach((m, i) => pluck(m, { delay: delay + i * 0.022, gain: 0.22 }));

/** Kirchenglocke (für Simon) */
export function bell(m, delay = 0) {
  const f = mtof(m);
  [[1, 0.2, 2.4], [2.0, 0.08, 1.6], [2.4, 0.05, 1.2], [3.0, 0.04, 0.9], [0.5, 0.06, 2.8]]
    .forEach(([k, g, d]) => tone(f * k, d, { gain: g, delay }));
}

/** Melodie summen oder spielen: 'C5:1 D5:.5 …' (wie js/data/music.js). Liefert die Dauer in Sekunden. */
export function playNotes(notes, { bpm = 90, kind = 'hum' } = {}) {
  if (!ctx) return 0;
  const beat = 60 / bpm;
  let t = 0;
  notes.split(/\s+/).filter((x) => x && x !== '|').forEach((tok) => {
    const [n, dRaw] = tok.split(':');
    const d = parseFloat(dRaw) * beat;
    if (n !== 'R') {
      const f = mtof(midi(n));
      if (kind === 'hum') { tone(f, d * 1.05, { type: 'triangle', gain: 0.16, delay: t }); tone(f * 2, d, { gain: 0.03, delay: t }); }
      else bell(midi(n), t);
    }
    t += d;
  });
  return t;
}

/** Musik leiser stellen, solange ein Minispiel selbst Töne macht */
export function duck(on) {
  if (on) start();
  ducked = on;
  applyVolume(true);
}
