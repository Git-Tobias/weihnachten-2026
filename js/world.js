// Die Dorfwelt: Aufbau, seitliches Scrollen (Ziehen, Pfeiltasten, Mausrad), Hotspots, Animationen.
import { WORLD_W, WORLD_H, mountainsSvg, hillsSvg, groundBack, groundFront, skySvg } from './art/backdrop.js';
import { GROUND, bake, tape, sign } from './art/helpers.js';
import { locationArt as art } from './art/index.js';
import { locations, hotspots } from './data/story.js';
import { state, save, check, on, emit } from './state.js';
import { $, anyModal, isVeiled, showTip, hideTip, toast } from './ui.js';

export const LOC_W = WORLD_W / locations.length;

let scale = 1, x = 0, target = 0, vel = 0, maxX = 0;
let svg, layers = {};
const walkers = [], skaters = [];
const keys = { left: false, right: false };

export const locIndex = (id) => locations.findIndex((l) => l.id === id);
export const locCenter = (id) => (locIndex(id) + 0.5) * LOC_W;

function veil(i, loc) {
  const x0 = i * LOC_W;
  return `<g class="veil">
    <rect x="${x0 - 40}" y="0" width="${LOC_W + 80}" height="${WORLD_H}" fill="url(#veilGrad)" mask="url(#veilMask)"/>
    ${tape(x0 + 120, GROUND - 60, x0 + 480, GROUND - 60)}
    ${bake(x0 + 120, GROUND + 30)}${bake(x0 + 480, GROUND + 30)}
    <path d="M${x0 + 250} ${GROUND - 54} l-10 26 M${x0 + 350} ${GROUND - 54} l10 26" stroke="#2b2b3a" stroke-width="3"/>
    ${sign(x0 + 300, GROUND - 10, 'Gesperrt · Krisenstab', { color: '#e5484d', size: 20 })}
  </g>`;
}

export function build() {
  const vp = $('#viewport');
  $('#sky-deco').innerHTML = skySvg();
  layers.far = $('#layer-far');
  layers.mid = $('#layer-mid');
  layers.world = $('#layer-world');
  layers.far.innerHTML = mountainsSvg(3400);
  layers.mid.innerHTML = hillsSvg(5000);

  let locs = '';
  locations.forEach((l, i) => {
    locs += `<g class="loc" data-loc="${l.id}">${art[l.art || l.id] ? art[l.art || l.id](i * LOC_W) : ''}${veil(i, l)}</g>`;
  });
  layers.world.innerHTML = `<svg id="world-svg" viewBox="0 0 ${WORLD_W} ${WORLD_H}" width="${WORLD_W}" height="${WORLD_H}">
    <defs><linearGradient id="veilGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1a4a" stop-opacity="0"/><stop offset=".35" stop-color="#2a1a4a" stop-opacity=".35"/><stop offset="1" stop-color="#2a1a4a" stop-opacity=".55"/>
    </linearGradient>
    <linearGradient id="veilEdge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="veilMask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#veilEdge)"/></mask></defs>
    <g id="ground-back">${groundBack()}</g>${locs}<g id="ground-front">${groundFront()}</g></svg>`;
  svg = $('#world-svg');

  svg.querySelectorAll('.walker').forEach((g) => {
    walkers.push({ g, x: +g.dataset.x, min: +g.dataset.min, max: +g.dataset.max, sp: +g.dataset.speed, dir: Math.random() < 0.5 ? -1 : 1, ph: Math.random() * 6, pause: 0 });
  });
  svg.querySelectorAll('.skater').forEach((g) => {
    const d = g.dataset;
    skaters.push({ g, cx: +d.cx, cy: +d.cy, rx: +d.rx, ry: +d.ry, sp: +d.speed, t: +(d.phase || 0) });
  });

  addAttentionMarkers();
  refresh();
  bindInput(vp);
  on('change', refresh);
  on('unlock', (id) => { if (locIndex(id) < 0) return; fresh.push(id); svg.querySelector(`.loc[data-loc="${id}"]`)?.classList.add('fresh'); });
  window.addEventListener('resize', resize);
  resize();
  scrollToWorldX(state.scroll || locCenter('absturz'), true);
  requestAnimationFrame(loop);
}

function addAttentionMarkers() {
  svg.querySelectorAll('[data-hs]').forEach((g) => {
    const def = hotspots[g.dataset.hs];
    const b = g.getBBox();
    // unsichtbare Trefferfläche, damit man nicht genau die Figur treffen muss
    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ x: b.x - 10, y: b.y - 10, width: b.width + 20, height: b.height + 20, fill: 'transparent', class: 'hit' }).forEach(([k, v]) => hit.setAttribute(k, v));
    g.prepend(hit);
    if (!def?.attention) return;
    const m = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    m.setAttribute('class', 'attn-mark');
    const [dx, dy] = def.markAt || [0, 0]; // optional: „!“ verschieben, falls es etwas verdeckt
    m.setAttribute('transform', `translate(${b.x + b.width / 2 + dx} ${b.y - 34 + dy})`);
    m.innerHTML = '<circle cy="-6" r="32" fill="transparent"/><circle class="attn-ring" r="24"/><g class="attn-bounce"><circle r="22" fill="#f7d23c" stroke="#fff" stroke-width="4"/><text y="10" text-anchor="middle" font-size="30" font-weight="700" fill="#2b2b3a">!</text></g>';
    g.append(m);
  });
}

/** Freischaltungen + Aufmerksamkeits-Markierungen an den Spielstand anpassen */
export function refresh() {
  if (!svg) return;
  svg.querySelectorAll('.loc').forEach((g) => g.classList.toggle('locked', !state.unlocked.includes(g.dataset.loc)));
  svg.querySelectorAll('[data-hs]').forEach((g) => {
    const def = hotspots[g.dataset.hs];
    g.classList.toggle('attention', !!def?.attention && check(def.attention));
    g.classList.toggle('gone', !!def?.show && !check(def.show)); // z. B. eingesammelte Zettel
  });
}

function resize() {
  const worldX = x / scale;
  scale = window.innerHeight / WORLD_H;
  maxX = Math.max(0, WORLD_W * scale - window.innerWidth);
  for (const k of ['far', 'mid', 'world']) {
    const s = layers[k].firstElementChild;
    const vbW = s.viewBox.baseVal.width;
    s.style.height = `${window.innerHeight}px`;
    s.style.width = `${vbW * scale}px`;
  }
  x = target = clamp(worldX * scale);
  apply();
}

const clamp = (v) => Math.max(0, Math.min(maxX, v));

export function scrollToWorldX(wx, instant = false) {
  endTour();
  target = clamp(wx * scale - window.innerWidth / 2);
  if (instant) { x = target; apply(); }
}
export const scrollToLoc = (id, instant) => scrollToWorldX(locCenter(id), instant);
export const viewCenterWorld = () => (x + window.innerWidth / 2) / scale;
export const currentLoc = () => locations[Math.min(locations.length - 1, Math.max(0, Math.floor(viewCenterWorld() / LOC_W)))].id;

let drawnX = NaN, drawnScale = 0;
function apply() {
  if (x === drawnX && scale === drawnScale) return; // Kamera steht: nichts neu setzen
  drawnX = x; drawnScale = scale;
  layers.world.style.transform = `translate3d(${-x}px,0,0)`;
  layers.mid.style.transform = `translate3d(${-x * 0.4}px,0,0)`;
  layers.far.style.transform = `translate3d(${-x * 0.15}px,0,0)`;
  idleOffscreen();
}

let lastLoc = '', saveTick = 0;
let last = performance.now();
/** Orte außerhalb des Bildes bekommen .idle: unsichtbar und ohne Animation (spart Stil- und Zeichenarbeit).
 *  Läuft bei jeder Kamerabewegung im selben Bild mit, darum ploppt beim Scrollen nichts auf. */
let locEls = [];
function idleOffscreen() {
  if (!locEls.length) locEls = [...svg.querySelectorAll('.loc')].map((g) => ({ g, idle: false }));
  const from = x / scale - 150, to = (x + window.innerWidth) / scale + 150;
  locEls.forEach((l, i) => {
    const idle = (i + 1) * LOC_W < from || i * LOC_W > to;
    if (idle !== l.idle) { l.idle = idle; l.g.classList.toggle('idle', idle); }
  });
}
const inView = (wx, pad = 120) => wx > x / scale - pad && wx < (x + window.innerWidth) / scale + pad;

function loop(now) {
  const real = (now - last) / 1000, dt = Math.min(0.05, real);
  last = now;
  if (isVeiled()) { requestAnimationFrame(loop); return; } // Welt ist verdeckt: nichts bewegen
  if (touring()) stepTour(Math.min(0.25, real)); // echte Zeit: Auch wenn es ruckelt, dauert die Fahrt nicht länger
  if (!anyModal()) {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) target = clamp(target + dir * 1100 * dt);
  }
  if (!dragging && Math.abs(vel) > 0.1) { target = clamp(target + vel); vel *= 0.92; }
  x += (target - x) * Math.min(1, dt * 10);
  if (Math.abs(target - x) < 0.3) x = target;
  apply();

  for (const w of walkers) {
    if (w.pause > 0) { w.pause -= dt; } else {
      w.x += w.dir * w.sp * dt;
      if (w.x > w.max || w.x < w.min) { w.dir *= -1; w.x = Math.max(w.min, Math.min(w.max, w.x)); w.pause = 0.6 + Math.random() * 1.6; }
      w.ph += dt * 10;
    }
    if (!inView(w.x)) continue;
    const bob = w.pause > 0 ? 0 : Math.abs(Math.sin(w.ph)) * -5;
    w.g.setAttribute('transform', `translate(${w.x.toFixed(1)} ${(GROUND + 6 + bob).toFixed(1)}) scale(${w.dir} 1)`);
  }
  for (const s of skaters) {
    s.t += s.sp * dt;
    if (!inView(s.cx, s.rx + 120)) continue;
    const sx = s.cx + Math.cos(s.t) * s.rx, sy = s.cy + Math.sin(s.t) * s.ry;
    const facing = -Math.sin(s.t) * Math.sign(s.sp) >= 0 ? 1 : -1;
    s.g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${facing} 1) rotate(${(Math.cos(s.t * 2) * 6).toFixed(1)})`);
  }

  if (++saveTick % 10 === 0) {
    const cl = currentLoc();
    if (cl !== lastLoc) { lastLoc = cl; emit('locview', cl); }
    const sc = Math.round(viewCenterWorld());
    if (saveTick % 60 === 0 && Math.abs(sc - (state.scroll || 0)) > 20) { state.scroll = sc; save(); }
  }
  requestAnimationFrame(loop);
}

// ── Kamerafahrt zum neuen Ort ──
// Wird im Gespräch ein Ort freigeschaltet, fährt die Kamera danach hin, erst dort hebt sich der Schleier (.fresh hält ihn so lange).
// Die Fahrt sperrt nichts: Ziehen, Mausrad, Pfeiltasten oder ein Klick auf die Ortsleiste brechen sie ab.
const fresh = [];   // freigeschaltet, aber noch nicht gezeigt
let tour = null;    // { from, to, t, ms } in Weltkoordinaten / Millisekunden
let calm = 0;       // so lange (s) ist schon kein Gespräch oder Fenster mehr offen

export const touring = () => !!tour || fresh.length > 0;
export function endTour() {
  tour = null;
  if (!fresh.length) return;
  fresh.length = 0;
  svg.querySelectorAll('.loc.fresh').forEach((g) => g.classList.remove('fresh'));
}
const stopTour = () => { if (tour) endTour(); };

function stepTour(dt) {
  if (!tour) {
    calm = anyModal() || dragging ? 0 : calm + dt; // kurz warten: Nach dem Gespräch kann gleich ein Rätsel starten
    if (calm < 0.4) return;
    calm = 0;
    const from = viewCenterWorld(), half = window.innerWidth / 2 / scale;
    const to = Math.max(half, Math.min(WORLD_W - half, locCenter(fresh[0])));
    tour = { from, to, t: 0, ms: Math.min(3200, 1100 + Math.abs(to - from) * 0.6) };
    vel = 0;
  }
  tour.t += dt * 1000;
  const p = Math.min(1, tour.t / tour.ms);
  const ease = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
  x = target = clamp((tour.from + (tour.to - tour.from) * ease) * scale - window.innerWidth / 2);
  if (p >= 1) endTour();
}

// ── Eingabe ──
let dragging = false, downX = 0, startT = 0, moved = 0, lastMoveX = 0;

function bindInput(vp) {
  vp.addEventListener('pointerdown', (e) => {
    if (anyModal() || e.button !== 0) return;
    stopTour();
    dragging = true; moved = 0; downX = lastMoveX = e.clientX; startT = target; vel = 0;
    vp.setPointerCapture(e.pointerId);
  });
  vp.addEventListener('pointermove', (e) => {
    if (dragging) {
      moved = Math.max(moved, Math.abs(e.clientX - downX));
      target = clamp(startT - (e.clientX - downX));
      x = target;
      vel = Math.max(-30, Math.min(30, -(e.clientX - lastMoveX)));
      lastMoveX = e.clientX;
      if (moved > 6) { vp.classList.add('dragging'); hideTip(); }
      return;
    }
    const hsEl = anyModal() ? null : hotspotAt(e.clientX, e.clientY);
    if (hsEl) showTip(hotspots[hsEl.dataset.hs]?.label || '', e.clientX, e.clientY);
    else hideTip();
  });
  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    vp.classList.remove('dragging');
    if (moved <= 6) {
      vel = 0;
      // Pointer-Capture leitet das Ziel um – darum das Element unter dem Zeiger neu bestimmen
      const t = document.elementFromPoint(e.clientX, e.clientY);
      click(t, e.clientX, e.clientY);
    }
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', () => { dragging = false; vp.classList.remove('dragging'); });
  vp.addEventListener('wheel', (e) => {
    if (anyModal()) return;
    e.preventDefault();
    stopTour();
    target = clamp(target + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY));
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
    if (keys.left || keys.right) stopTour();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
  });
  window.addEventListener('blur', () => { keys.left = keys.right = false; });
}

/** Figur unter dem Zeiger (null = keine). Gezeichnetes geht vor: Die unsichtbaren Trefferflächen (.hit) reichen über die Figur hinaus
 *  und dürfen den Nachbarn nicht verdecken (Ortsschild über Pixel). Ebenso wenig der Schleier eines gesperrten Nachbarorts (Bäckerei über Funke).
 *  Läuft gerade ein Quatsch-Elf davor, gewinnt die Figur dahinter, die ein „!“ hat. */
export function hotspotAt(cx, cy) {
  const drawn = [], near = [];
  const here = locations[Math.floor((x + cx) / scale / LOC_W)]; // der Schleier ragt etwas über den Ort hinaus, also zählt die Position
  const veiled = !!here && !state.unlocked.includes(here.id);
  for (const n of document.elementsFromPoint(cx, cy)) {
    const g = n.closest('[data-hs]');
    if (g && !g.closest('.locked')) (n.classList.contains('hit') ? near : drawn).push(g);
  }
  const all = veiled ? drawn : [...drawn, ...near];
  if (all[0] && !hotspots[all[0].dataset.hs]?.cycle) return all[0];
  return all.find((g) => g.classList.contains('attention')) || all[0] || null;
}

function click(t, cx, cy) {
  if (!t || anyModal()) return;
  const h = hotspotAt(cx, cy);
  if (h) { hideTip(); emit('interact', h.dataset.hs); return; }
  const locked = t.closest?.('.loc.locked');
  if (locked) {
    const l = locations.find((q) => q.id === locked.dataset.loc);
    toast(`${l.name}: noch abgesperrt. Der Krisenstab räumt noch.`, { kind: 'warn' });
    emit('sfx', 'nope');
  }
}

