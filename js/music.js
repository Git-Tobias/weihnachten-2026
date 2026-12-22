// Musik-Player: spielt die Playlist aus js/data/music.js abwechselnd ab.
// Melodie + automatisch gewählte Begleitakkorde + optional Schellen. Dateien (file:) werden als Audio geloopt.
import { playlist } from './data/music.js';

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (name) => {
  const m = name.match(/^([A-G])([#b]?)(-?\d)$/);
  if (!m) return null;
  return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
};
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

export function parse(song) {
  const notes = [];
  let t = 0;
  song.notes.split(/\s+/).filter((x) => x && x !== '|').forEach((tok) => {
    const [n, d] = tok.split(':');
    const dur = parseFloat(d);
    if (n !== 'R') notes.push({ t, m: midi(n) + (song.transpose || 0), d: dur });
    t += dur;
  });
  return { notes, length: t };
}

// Akkorde (C-Dur-Stufen) pro Takt passend zur Melodie wählen
const CHORDS = [
  { root: 0, tones: [0, 4, 7], bias: 0.3 }, { root: 5, tones: [5, 9, 0], bias: 0.2 }, { root: 7, tones: [7, 11, 2, 5], bias: 0.2 },
  { root: 9, tones: [9, 0, 4], bias: 0 }, { root: 2, tones: [2, 5, 9], bias: 0 }, { root: 4, tones: [4, 7, 11], bias: -0.1 },
];
function harmonize(song, parsed) {
  const bars = [];
  const tr = song.transpose || 0;
  const starts = [];
  for (let b = song.pickup || 0; b < parsed.length; b += song.meter) starts.push(b);
  if (song.pickup) starts.unshift(0);
  starts.forEach((s, i) => {
    const e = i + 1 < starts.length ? starts[i + 1] : parsed.length;
    const inBar = parsed.notes.filter((n) => n.t >= s && n.t < e);
    if (!inBar.length) return;
    let best = CHORDS[0], bestScore = -1;
    CHORDS.forEach((c) => {
      let sc = c.bias;
      inBar.forEach((n, k) => {
        const pc = (((n.m - tr) % 12) + 12) % 12;
        if (c.tones.includes(pc)) sc += n.d * (k === 0 ? 1.5 : 1);
      });
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    bars.push({ t: s, d: e - s, root: best.root + tr, tones: best.tones.map((x) => x + tr) });
  });
  return bars;
}

// ── Klangfarben ──
function voice(ctx, out, t, f, dur, kind, vel = 1) {
  const g = ctx.createGain();
  g.connect(out);
  const osc = (type, freq, gain, detune = 0) => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = detune; og.gain.value = gain;
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 1.6);
    return o;
  };
  const decay = (peak, len) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak * vel, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  };
  switch (kind) {
    case 'musicbox':
      decay(0.16, Math.max(0.6, dur * 1.4));
      osc('sine', f * 2, 1); osc('sine', f * 4, 0.25); osc('sine', f * 6.02, 0.06);
      break;
    case 'flute': {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12 * vel, t + 0.06);
      g.gain.setValueAtTime(0.1 * vel, t + Math.max(0.08, dur * 0.85));
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.12);
      const o = osc('sine', f, 1); osc('triangle', f * 2, 0.08);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t + 0.15); lfo.stop(t + dur + 0.3);
      break;
    }
    case 'marimba':
      decay(0.2, 0.55);
      osc('sine', f, 1); osc('sine', f * 4, 0.12); osc('sine', f * 10, 0.02);
      break;
    case 'pluck':
      decay(0.16, 0.45);
      osc('triangle', f, 1); osc('sine', f * 2, 0.3);
      break;
    default: // bells
      decay(0.15, Math.max(0.9, dur * 1.6));
      osc('sine', f, 1); osc('sine', f * 2, 0.28); osc('sine', f * 3.01, 0.1); osc('sine', f * 4.2, 0.05);
  }
}

function pad(ctx, out, t, bar, beat, kind) {
  if (kind === 'none') return;
  const dur = bar.d * beat;
  const g = ctx.createGain();
  const peak = kind === 'strings' ? 0.035 : 0.05;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + Math.min(0.4, dur * 0.3));
  g.gain.setValueAtTime(peak, t + dur * 0.8);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
  let node = g;
  if (kind === 'strings') {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200;
    g.connect(lp); node = lp;
  }
  node.connect(out);
  const pc = (x) => ((x % 12) + 12) % 12;
  const freqs = [mtof(36 + pc(bar.root)), ...bar.tones.slice(0, 3).map((x) => mtof(55 + pc(x - 7)))];
  freqs.forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = kind === 'strings' ? 'sawtooth' : (i === 0 ? 'triangle' : 'sine');
    o.frequency.value = f;
    if (kind === 'strings') o.detune.value = (i % 2 ? 6 : -6);
    const og = ctx.createGain(); og.gain.value = i === 0 ? 1.3 : 0.7;
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.1);
  });
}

let noiseBuf;
function jingle(ctx, out, t, accent) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7000;
  g.gain.setValueAtTime(accent ? 0.07 : 0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  s.connect(hp); hp.connect(g); g.connect(out); s.start(t); s.stop(t + 0.2);
}

/** Erzeugt den Player. onSong(title) wird bei jedem Liedwechsel aufgerufen. */
export function createPlayer(ctx, out, { onSong, getVolume } = {}) {
  let order = [], pos = -1, timer = 0, audioEl = null, gen = 0;

  const shuffle = (first) => {
    order = playlist.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // „O Tannenbaum“ beim allerersten Start zuerst
    if (first) { const k = order.indexOf(0); [order[0], order[k]] = [order[k], order[0]]; }
  };

  function stop() {
    gen++;
    clearInterval(timer);
    if (audioEl) { audioEl.pause(); audioEl = null; }
  }

  function next() {
    stop();
    pos++;
    if (!order.length) shuffle(true);
    else if (pos >= order.length) { pos = 0; shuffle(false); }
    const song = playlist[order[pos]];
    onSong?.(song.title);
    if (song.file) return playFile(song);
    playSynth(song);
  }

  function playFile(song) {
    audioEl = new Audio(song.file);
    audioEl.volume = getVolume?.() ?? 0.5;
    audioEl.onended = () => setTimeout(next, 1500);
    audioEl.play().catch(() => setTimeout(next, 500));
  }

  function playSynth(song) {
    const my = gen;
    const parsed = parse(song);
    const bars = harmonize(song, parsed);
    const beat = 60 / song.bpm;
    const rounds = 2; // jedes Lied zweimal, beim zweiten Mal eine Oktave höher bzw. anderer Klang
    const total = parsed.length * rounds;
    const t0 = ctx.currentTime + 0.4;
    const events = [];
    for (let r = 0; r < rounds; r++) {
      const off = r * parsed.length;
      parsed.notes.forEach((n) => events.push({ type: 'n', t: off + n.t, n, r }));
      bars.forEach((b) => events.push({ type: 'b', t: off + b.t, b }));
      if (song.jingle) for (let k = 0; k < parsed.length; k++) events.push({ type: 'j', t: off + k, acc: (k - (song.pickup || 0)) % song.meter === 0 });
    }
    events.sort((a, b) => a.t - b.t);
    let i = 0;
    const second = { bells: 'musicbox', musicbox: 'bells', flute: 'bells', marimba: 'musicbox', pluck: 'marimba' };
    timer = setInterval(() => {
      if (my !== gen) return;
      const horizon = ctx.currentTime + (document.hidden ? 2 : 0.5); // im Hintergrund taktet der Browser langsamer
      while (i < events.length && t0 + events[i].t * beat < horizon) {
        const e = events[i++], at = t0 + e.t * beat;
        if (e.type === 'n') voice(ctx, out, at, mtof(e.n.m), e.n.d * beat, e.r ? second[song.lead] || song.lead : song.lead, e.r ? 0.9 : 1);
        else if (e.type === 'b') pad(ctx, out, at, e.b, beat, song.pad || 'warm');
        else jingle(ctx, out, at, e.acc);
      }
      if (i >= events.length && ctx.currentTime > t0 + total * beat + 2.5) next();
    }, 120);
  }

  return {
    start: () => { if (pos === -1) next(); },
    current: () => (pos >= 0 ? playlist[order[pos]]?.title : ''),
    next,
    stop,
    setFileVolume: (v) => { if (audioEl) audioEl.volume = v; },
  };
}
