// HUD: Titelzeile mit Kapitel, Lage-Ticker, Knöpfe (Notizbuch, Tafel, Ton, Menü) und Ortsleiste.
import { chapters, locations, ticker } from './data/story.js';
import { state, on, emit, check } from './state.js';
import { el, icon, toast, isVeiled } from './ui.js';
import * as notebook from './notebook.js';
import * as board from './giftboard.js';
import * as audio from './audio.js';
import { scrollToLoc } from './world.js';

let chapterEl, statusEl, placebar;

export function init({ onMenu }) {
  const hud = el(`<header id="hud">
    <div class="hud-left">
      <div class="logo">Frostwinkel</div>
      <div class="chapter"><span class="ch-title"></span><span class="ch-status"></span></div>
    </div>
    <div class="ticker"><div class="ticker-label">LAGE</div><div class="ticker-track"><span></span></div></div>
    <div class="hud-right">
      <button id="btn-notebook" class="hud-btn" title="Notizbuch (N)">${icon('book')}<span class="badge"></span></button>
      <button id="btn-board" class="hud-btn" title="Geschenke-Tafel (G)">${icon('gift')}<span class="count">0/9</span></button>
      <div class="vol">
        <button id="btn-mute" class="hud-btn" title="Ton an/aus (M)">${icon('vol', 'on')}${icon('mute', 'off')}</button>
        <label class="vol-row" title="Lautstärke der Musik"><span>Musik</span><input class="vol-range" data-kind="music" type="range" min="0" max="100" aria-label="Lautstärke Musik"></label>
        <label class="vol-row" title="Lautstärke der Soundeffekte und Minispiel-Töne"><span>Effekte</span><input class="vol-range" data-kind="sfx" type="range" min="0" max="100" aria-label="Lautstärke Soundeffekte"></label>
        <label class="vol-row" title="Lautstärke der Ortsgeräusche (Wind, Stimmen, Kaminfeuer …)"><span>Orte</span><input class="vol-range" data-kind="amb" type="range" min="0" max="100" aria-label="Lautstärke Ortsgeräusche"></label>
      </div>
      <button id="btn-menu" class="hud-btn" title="Menü">${icon('menu')}</button>
    </div></header>`);
  document.body.append(hud);
  chapterEl = hud.querySelector('.ch-title');
  statusEl = hud.querySelector('.ch-status');


  hud.querySelector('#btn-notebook').onclick = () => { emit('sfx', 'click'); notebook.toggle(); };
  hud.querySelector('#btn-board').onclick = () => { emit('sfx', 'click'); board.toggle(); };
  hud.querySelector('#btn-menu').onclick = () => { emit('sfx', 'click'); onMenu(); };

  const ranges = [...hud.querySelectorAll('.vol-range')];
  const muteBtn = hud.querySelector('#btn-mute');
  const syncVol = () => {
    muteBtn.classList.toggle('muted', audio.settings.muted);
    ranges.forEach((r) => { r.value = Math.round(audio.settings[r.dataset.kind] * 100); r.style.setProperty('--v', `${r.value}%`); });
  };
  ranges.forEach((r) => {
    r.addEventListener('input', () => { audio.start(); audio.setVolume(r.dataset.kind, r.value / 100); syncVol(); });
    // Probeton beim Loslassen des Effekte-Reglers, damit man die Lautstärke hört
    if (r.dataset.kind === 'sfx') r.addEventListener('change', () => emit('sfx', 'note'));
  });
  muteBtn.onclick = () => { audio.toggleMute(); syncVol(); };
  syncVol();

  window.addEventListener('keydown', (e) => {
    if ((e.target.tagName === 'INPUT' && e.target.type !== 'range') || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'm') { audio.toggleMute(); syncVol(); }
    if (document.body.classList.contains('title-open')) return;
    if (k === 'n' && canPanel('notebook')) notebook.toggle();
    if (k === 'g' && canPanel('giftboard')) board.toggle();
    if (e.key === 'Escape') { notebook.close(); board.close(); }
  });

  // Ortsleiste
  placebar = el('<nav id="placebar"></nav>');
  locations.forEach((l) => {
    const b = el(`<button class="place" data-loc="${l.id}"><span class="dot"></span><span class="pname"></span></button>`);
    b.querySelector('.pname').textContent = l.name;
    b.onclick = () => { emit('sfx', 'click'); scrollToLoc(l.id); };
    placebar.append(b);
  });
  document.body.append(placebar);

  on('change', update);
  on('locview', (id) => placebar.querySelectorAll('.place').forEach((b) => b.classList.toggle('here', b.dataset.loc === id)));
  on('unlock', (id) => {
    const l = locations.find((q) => q.id === id);
    if (l) toast(`Neuer Ort freigegeben: ${l.name}`, { kind: 'unlock' });
    emit('sfx', 'unlock');
  });
  on('chapter', (n) => {
    const c = chapters.find((q) => q.id === n);
    if (c) toast(c.title, { kind: 'chapter', ms: 4200 });
  });
  update();
}

/** Notizbuch und Tafel gehen in der Welt, im Gespräch und wenn sie selbst offen sind (dann schließt die Taste sie) */
const canPanel = (id) => !isVeiled() || isPanel(id);
const isPanel = (id) => !document.getElementById(id)?.classList.contains('hidden');

/** Lage-Ticker: nur Meldungen, deren Bedingung gerade stimmt. Text nur bei Änderung setzen (sonst springt das Laufband). */
function updateTicker() {
  const track = document.querySelector('#hud .ticker-track span');
  const lines = ticker.filter((t) => typeof t === 'string' || check(t.if)).map((t) => (typeof t === 'string' ? t : t.text));
  const txt = [...lines, ...lines].join('   ✦   ');
  if (track.textContent === txt) return;
  track.textContent = txt;
  // gleichmäßiges, ruhiges Tempo unabhängig von der Textlänge (Tobi: vorher zu schnell)
  const pxPerSec = 115 * (window.innerHeight / 1080);
  track.style.animationDuration = `${Math.round(track.scrollWidth / pxPerSec)}s`;
}

function update() {
  const c = chapters.find((q) => q.id === state.chapter) || chapters[0];
  chapterEl.textContent = c.title;
  statusEl.textContent = c.status;
  updateTicker();
  placebar.querySelectorAll('.place').forEach((b) => b.classList.toggle('locked', !state.unlocked.includes(b.dataset.loc)));
}
