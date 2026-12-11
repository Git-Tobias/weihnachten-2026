// Ortsgeräusche (WebAudio, ohne Dateien): Jeder Ort hat eine eigene Klangschicht aus js/data/ambient.js.
// Die Lautstärke jedes Ortes folgt der Scroll-Position, so blenden die Orte beim Scrollen weich ineinander.
// Startet mit dem ersten Klick (Event 'audiostart' aus audio.js), läuft über den Effekte-Regler.
import { on, state } from './state.js';
import { anyModal } from './ui.js';
import { locations } from './data/story.js';
import { ambient, musicLevel } from './data/ambient.js';
import { viewCenterWorld, LOC_W } from './world.js';
import { midi, setMusicLevel } from './audio.js';

let ctx, white, brown;
const places = [];
const rnd = (a, b) => a + Math.random() * (b - a);
const hz = (note) => 440 * 2 ** ((midi(note) - 69) / 12);

function noiseBuffer(sec, kind) {
  const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return b;
}
const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const filter = (type, freq, q = 1) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; };
function loop(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * buf.duration); return s; }
function lfo(rate, depth, param) { const o = ctx.createOscillator(); o.frequency.value = rate; o.connect(gainNode(depth)).connect(param); o.start(); }

// ── Dauergeräusche ──
const LAYERS = {
  wind(out, { freq = 500, gust = 0.4 }) {
    const f = filter('bandpass', freq, 0.6), g = gainNode(1 - gust / 2);
    loop(brown).connect(f).connect(g).connect(out);
    lfo(rnd(0.05, 0.1), freq * 0.45, f.frequency);
    lfo(rnd(0.08, 0.16), gust / 2, g.gain);
  },
  murmur(out) { // Stimmengewirr: drei Formant-Bänder, die unregelmäßig lauter und leiser werden
    [[320, 3], [620, 4], [1100, 5]].forEach(([fr, q]) => {
      const g = gainNode(0.35);
      loop(white).connect(filter('bandpass', fr * rnd(0.9, 1.1), q)).connect(g).connect(out);
      lfo(rnd(0.3, 1.2), 0.25, g.gain);
    });
  },
  hum(out, { freq = 60, fan = 0 }) {
    [[1, 0.25], [2, 0.08], [3, 0.03]].forEach(([k, v]) => {
      const o = ctx.createOscillator(); o.frequency.value = freq * k; o.connect(gainNode(v)).connect(out); o.start();
    });
    if (fan) loop(white).connect(filter('lowpass', 900, 0.5)).connect(gainNode(fan * 0.4)).connect(out);
  },
  drone(out, { notes = ['C3', 'G3', 'C4'] }) { // leise Orgel, die langsam an- und abschwillt
    const g = gainNode(0.7), lp = filter('lowpass', 1400, 0.5);
    lp.connect(g).connect(out);
    lfo(0.05, 0.3, g.gain);
    notes.forEach((n) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = rnd(-4, 4); o.connect(gainNode(0.08)).connect(lp); o.start(); });
  },
  rattle(out, { rate = 18, freq = 2200 }) { // Projektor: Rauschen, im Takt zerhackt
    const g = gainNode(0.5);
    loop(white).connect(filter('bandpass', freq, 1.2)).connect(g).connect(out);
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = rate; o.connect(gainNode(0.45)).connect(g.gain); o.start();
  },
};

// ── Einzelgeräusche ──
function ping(out, f, d, g, t, type = 'sine') {
  const o = ctx.createOscillator(), e = gainNode(0);
  o.type = type; o.frequency.value = f;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + 0.005); e.gain.exponentialRampToValueAtTime(0.0005, t + d);
  o.connect(e).connect(out); o.start(t); o.stop(t + d + 0.05);
  return o;
}
function burst(out, t, d, freq, q, g, type = 'bandpass', buf = white) {
  const s = ctx.createBufferSource(), e = gainNode(0), f = filter(type, freq, q);
  s.buffer = buf;
  e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0005, t + d);
  s.connect(f).connect(e).connect(out); s.start(t, Math.random() * (buf.duration - d - 0.1)); s.stop(t + d + 0.05);
  return f;
}
const EVENTS = {
  clink: (out, t, g) => [2900, 3650].forEach((f, i) => ping(out, f * rnd(0.97, 1.03), 0.3, 0.06 * g, t + i * 0.07)),
  bell: (out, t, g, { note = 'G4' }) => [[1, 0.12, 3], [2.76, 0.04, 1.4], [5.4, 0.02, 0.7]].forEach(([k, v, d]) => ping(out, hz(note) * k, d, v * g, t)),
  owl(out, t, g) {
    [[0, 410, 0.35], [0.5, 390, 0.6]].forEach(([dt, f, d]) => {
      const o = ping(out, f, d, 0.12 * g, t + dt);
      o.frequency.setValueAtTime(f, t + dt); o.frequency.linearRampToValueAtTime(f * 0.93, t + dt + d);
    });
  },
  beep: (out, t, g) => [0, 0.16].forEach((dt) => ping(out, 1760, 0.07, 0.025 * g, t + dt, 'square')),
  pop: (out, t, g) => burst(out, t, 0.05, rnd(900, 1600), 4, 0.6 * g),
  crackle: (out, t, g) => burst(out, t, rnd(0.01, 0.035), rnd(2500, 5000), 1, rnd(0.15, 0.45) * g),
  ding: (out, t, g) => ping(out, 2093, 1.5, 0.07 * g, t),
  scrape(out, t, g) { // Kufen auf dem Eis
    const f = burst(out, t, 0.6, 1800, 3, 0.25 * g, 'bandpass');
    f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(3800, t + 0.55);
  },
  tick: (out, t, g) => { for (let i = 0; i < 16; i++) burst(out, t + i * 0.04, 0.01, 5000, 2, 0.3 * g); }, // Freilauf vom Rennrad
  sputter: (out, t, g) => { for (let i = 0; i < 5; i++) burst(out, t + i * 0.14 + rnd(0, 0.05), 0.09, rnd(110, 200), 1, 0.5 * g, 'lowpass', brown); },
  flap: (out, t, g) => { for (let i = 0; i < 3; i++) burst(out, t + i * rnd(0.09, 0.14), 0.07, 450, 0.7, 0.35 * g, 'lowpass'); }, // Vorzelt im Wind
  crunch: (out, t, g) => { for (let i = 0; i < 4; i++) burst(out, t + i * 0.42, 0.12, 1200, 0.8, 0.12 * g, 'lowpass'); }, // Schritte im Schnee
};

function build(out) {
  white = noiseBuffer(2, 'white');
  brown = noiseBuffer(4, 'brown');
  locations.forEach((l, i) => {
    const def = ambient[l.id];
    if (!def) return;
    const g = gainNode(0);
    g.connect(out);
    (def.layers || []).forEach((ly) => { const lg = gainNode(ly.gain ?? 1); lg.connect(g); LAYERS[ly.type]?.(lg, ly); });
    const events = (def.events || []).map((ev) => ({ ...ev, next: ctx.currentTime + rnd(...ev.every) }));
    places.push({ id: l.id, center: (i + 0.5) * LOC_W, gain: g, events });
  });
}

function tick() {
  if (document.hidden || ctx.state !== 'running') return;
  const now = ctx.currentTime, view = viewCenterWorld();
  const quiet = anyModal() ? 0.35 : 1;
  places.forEach((p) => {
    let w = Math.max(0, 1 - Math.abs(view - p.center) / (LOC_W * 0.85));
    w = w * w * (3 - 2 * w); // weicher Übergang
    if (!state.unlocked.includes(p.id)) w *= 0.5; // gesperrte Orte nur gedämpft
    p.gain.gain.setTargetAtTime(w * quiet, now, 0.4);
    p.events.forEach((ev) => {
      if (now < ev.next) return;
      ev.next = now + rnd(...ev.every);
      if (w > 0.15) EVENTS[ev.type]?.(p.gain, now + 0.05, ev.gain ?? 1, ev);
    });
  });
  setMusicLevel(state.chapter >= 4 ? musicLevel.finale : musicLevel.world);
}

export function init() {
  on('audiostart', ({ ctx: c, out }) => {
    if (ctx || !out) return;
    ctx = c;
    build(out);
    setInterval(tick, 120);
    tick();
  });
}

/** Für den Selbsttest: alle verwendeten Typen müssen hier existieren. */
export const ambientTypes = { layers: Object.keys(LAYERS), events: Object.keys(EVENTS) };
