// Ortsgeräusche aus echten Aufnahmen (assets/audio/orte/, Quellen in docs/QUELLEN.md, Daten in js/data/ambient.js).
// Überall läuft leise der Wind-Teppich (base). Jeder Ort hat höchstens eine eigene Schicht, deren Lautstärke der
// Scroll-Position folgt (weiche Überblendung), und seltene Einzelgeräusche. Startet mit dem ersten Klick
// (Event 'audiostart' aus audio.js) und läuft über den eigenen Regler „Orte“.
import { on, state } from './state.js';
import { anyModal } from './ui.js';
import { locations } from './data/story.js';
import { ambient, base, sounds, musicLevel } from './data/ambient.js';
import { viewCenterWorld, LOC_W } from './world.js';
import { setMusicLevel } from './audio.js';

const DIR = 'assets/audio/orte/';
let ctx, out, hall, baseGain;
const buffers = {}; // Name → [AudioBuffer, …]
const places = [];
const rnd = (a, b) => a + Math.random() * (b - a);
const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const lowpass = (hz) => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; f.Q.value = 0.5; return f; };

/** Nahtlose Schleife: Stille an den Enden weg (MP3-Polster), dann das Ende 1 s lang in den Anfang überblenden. */
function seamless(buf, fade = 1) {
  const src = buf.getChannelData(0);
  let a = 0, b = src.length;
  while (a < b && Math.abs(src[a]) < 1e-4) a++;
  while (b > a && Math.abs(src[b - 1]) < 1e-4) b--;
  const F = Math.min(Math.floor(fade * buf.sampleRate), Math.floor((b - a) / 3)), N = b - a - F;
  const res = ctx.createBuffer(1, N, buf.sampleRate), d = res.getChannelData(0);
  for (let i = 0; i < N; i++) d[i] = src[a + i];
  for (let i = 0; i < F; i++) { const k = i / F; d[i] = src[a + i] * Math.sqrt(k) + src[a + N + i] * Math.sqrt(1 - k); }
  return res;
}

/** Kleiner Hall aus abklingendem Rauschen (für die Glocke) */
function makeHall(sec = 2.8) {
  const n = Math.floor(ctx.sampleRate * sec), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  conv.connect(gainNode(0.5)).connect(out);
  return conv;
}

async function load(name) {
  const def = sounds[name];
  buffers[name] = await Promise.all(def.files.map(async (f) => {
    const raw = await (await fetch(DIR + f)).arrayBuffer();
    const buf = await ctx.decodeAudioData(raw);
    return def.loop ? seamless(buf) : buf;
  }));
}

function loopLayer(dest, { sound, gain = 1, lowpass: lp }) {
  const buf = buffers[sound]?.[0];
  if (!buf) return;
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
  let node = s;
  if (lp) node = node.connect(lowpass(lp));
  node.connect(gainNode(gain)).connect(dest);
  s.start(0, Math.random() * buf.duration);
}

function playEvent(dest, ev, t) {
  const list = buffers[ev.sound];
  if (!list?.length) return;
  const [n, gap] = ev.repeat || [1, 0];
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  const g = gainNode((ev.gain ?? 1) * rnd(0.8, 1.1));
  if (pan) { pan.pan.value = rnd(-0.6, 0.6); g.connect(pan).connect(dest); } else g.connect(dest);
  if (ev.hall) g.connect(hall);
  for (let i = 0; i < n; i++) {
    const s = ctx.createBufferSource();
    s.buffer = list[Math.floor(Math.random() * list.length)];
    s.playbackRate.value = (ev.rate ?? 1) * rnd(0.94, 1.06);
    s.connect(g); s.start(t + i * gap * rnd(0.9, 1.1));
  }
}

function build() {
  hall = makeHall();
  baseGain = gainNode(0);
  baseGain.connect(out);
  loopLayer(baseGain, base);
  locations.forEach((l, i) => {
    const def = ambient[l.id];
    if (!def) return;
    const g = gainNode(0);
    g.connect(out);
    (def.layers || []).forEach((ly) => loopLayer(g, ly));
    const events = (def.events || []).map((ev) => ({ ...ev, next: ctx.currentTime + rnd(ev.every[0] / 3, ev.every[1]) }));
    places.push({ id: l.id, center: (i + 0.5) * LOC_W, gain: g, events });
  });
}

function tick() {
  if (document.hidden || ctx.state !== 'running') return;
  const now = ctx.currentTime, view = viewCenterWorld();
  const quiet = anyModal() ? 0.4 : 1;
  baseGain.gain.setTargetAtTime((base.gain ?? 1) * quiet, now, 0.8);
  places.forEach((p) => {
    let w = Math.max(0, 1 - Math.abs(view - p.center) / (LOC_W * 0.85));
    w = w * w * (3 - 2 * w); // weicher Übergang
    if (!state.unlocked.includes(p.id)) w *= 0.5; // gesperrte Orte nur gedämpft
    p.gain.gain.setTargetAtTime(w * quiet, now, 0.6);
    p.events.forEach((ev) => {
      if (now < ev.next) return;
      ev.next = now + rnd(...ev.every);
      if (w > 0.3 && !anyModal()) playEvent(p.gain, ev, now + 0.05); // in Dialogen und Minispielen keine Einzelgeräusche
    });
  });
  setMusicLevel(state.chapter >= 4 ? musicLevel.finale : musicLevel.world);
}

export function init() {
  on('audiostart', async ({ ctx: c, out: o }) => {
    if (ctx || !o) return;
    ctx = c; out = o;
    setMusicLevel(state.chapter >= 4 ? musicLevel.finale : musicLevel.world);
    try {
      await Promise.all(Object.keys(sounds).map(load));
    } catch (e) {
      console.warn('Ortsgeräusche konnten nicht geladen werden:', e.message);
      return;
    }
    build();
    setInterval(tick, 150);
    tick();
  });
}
