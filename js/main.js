// Einstiegspunkt: Sprites laden, Welt + UI aufbauen, Titelbildschirm zeigen.
import { state, hasSave, reset, save, apply, on } from './state.js';
import { el, ask, openModal, closeModal } from './ui.js';
import * as world from './world.js';
import * as dialog from './dialog.js';
import * as notebook from './notebook.js';
import * as board from './giftboard.js';
import * as hud from './hud.js';
import * as engine from './engine.js';
import * as audio from './audio.js';
import { startSnow } from './snow.js';
import { playIntro } from './scenes/intro.js';
import * as ambient from './ambient.js';
import { people, gifts } from './data/gifts.js';
import { symbolSvg } from './art/symbols.js';
import { gate } from './sperre.js';
import { preload } from './minigames/index.js';
import * as wach from './wach.js';
import * as leerlauf from './leerlauf.js';

/** Fortschritt für den Titelbildschirm: 9 Symbole, gefundene in Personenfarbe. */
function progressRow() {
  const n = gifts.filter((g) => state.gifts[g.id]).length;
  const icons = gifts.map((g) => `<span class="${state.gifts[g.id] ? 'got' : ''}">${symbolSvg(g.symbol, state.gifts[g.id] ? people[g.person].color : '#fff')}</span>`).join('');
  return `<div class="title-progress"><div class="tp-icons">${icons}</div><div class="tp-text">${n} von 9 Geschenken gefunden</div></div>`;
}

async function loadSprites() {
  const get = async () => {
    const r = await fetch('assets/svg/sprites.svg');
    if (!r.ok) throw new Error(`sprites.svg: HTTP ${r.status}`);
    return r.text();
  };
  document.getElementById('sprites').innerHTML = await get().catch(get); // bei wackeligem WLAN ein zweiter Versuch
}

function titleScreen() {
  if (document.getElementById('title')) return;
  const canContinue = hasSave();
  const ended = canContinue && state.flags.abgeflogen;
  const t = el(`<div id="title" class="overlay title">
    <div class="title-card">
      <div class="title-kicker">${ended ? 'Frohe Weihnachten!' : 'Eine Weihnachtsgeschichte in 3 Kapiteln'}</div>
      <h1>Frostwinkel</h1>
      <div class="title-sub">Notlandung an Heiligabend</div>
      ${canContinue ? progressRow() : ''}
      <div class="title-buttons">
        ${canContinue ? `<button class="btn btn-big" data-a="continue">${ended ? 'Durchs Dorf spazieren' : 'Weiterspielen'}</button>` : ''}
        ${ended ? '<button class="btn" data-a="replay">Abflug noch mal ansehen</button>' : ''}
        <button class="btn ${canContinue ? 'btn-ghost' : 'btn-big'}" data-a="new">${canContinue ? 'Neu beginnen' : 'Spiel starten'}</button>
      </div>
      <p class="title-hint">Für Markus, Bettina und Steffen · Ton an! · Vollbild mit F11</p>
    </div></div>`);
  document.body.append(t);
  document.body.classList.add('title-open');
  openModal('title');
  t.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    audio.start();
    if (b.dataset.a === 'new') {
      if (canContinue && !(await ask('Neu beginnen? Der bisherige Spielstand geht verloren.', 'Ja, neu beginnen'))) return;
      dialog.cancel();
      reset();
      state.started = true;
      save();
      close(t);
      await newGame();
    } else if (b.dataset.a === 'replay') {
      close(t);
      const { takeoff } = await import('./minigames/abflug.js');
      openModal('replay');
      await takeoff();
      closeModal('replay');
    } else {
      close(t);
      if (dialog.isActive()) return; // Menü mitten im Gespräch geöffnet: einfach weiterreden
      if (await engine.resume()) return; // Belohnung war noch offen, als das Spiel zuging
      if (!state.flags.introDone) { world.scrollToLoc('absturz', true); dialog.play('intro'); }
    }
  });
}

// Spielleitung startet etwas, während das Titelbild oder das Intro noch offen ist:
// beides weg, sonst liegt es über dem Minispiel (kein Ton, nichts klickbar; Tobi, b1).
on('admin:stage', () => {
  audio.start();
  dialog.cancel();
  document.querySelector('.minigame .mg-cancel')?.click();
  const t = document.getElementById('title');
  if (t && !t.classList.contains('out')) {
    if (!state.started) { state.started = true; save(); }
    close(t);
  }
  document.querySelector('.intro .intro-skip')?.click();
});

function close(t) {
  t.classList.add('out');
  document.body.classList.remove('title-open');
  setTimeout(() => t.remove(), 500);
  closeModal('title');
}

async function newGame() {
  world.scrollToLoc('absturz', true);
  await playIntro();
  await new Promise((r) => setTimeout(r, 500));
  await dialog.play('intro');
}

function openMenu() {
  titleScreen();
}

async function boot() {
  wach.init();
  await loadSprites();
  world.build();
  startSnow(document.getElementById('snow'));
  dialog.init();
  notebook.init();
  board.init();
  hud.init({ onMenu: openMenu });
  engine.init();
  ambient.init();
  leerlauf.init();
  const isAdmin = new URLSearchParams(location.search).has('admin');
  if (isAdmin) (await import('./admin.js')).init();
  document.body.classList.add('ready');
  // Vor Heiligabend nur Countdown (js/data/sperre.js); die Spielleitung (?admin) kommt immer durch
  await gate({ bypass: isAdmin });
  titleScreen();
  setTimeout(preload, 1500); // Minispiele im Voraus laden: Danach braucht das Spiel kein Internet mehr
}

boot().catch((err) => {
  console.error(err);
  window.ladeFehler?.();
});
// für Konsole/Debug
window.frostwinkel = { state, apply };
