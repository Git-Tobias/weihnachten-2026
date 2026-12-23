// Spielleiter-Seite (nur mit ?admin in der URL): Kapitel springen, Orte & Geschenke freischalten, Notfall-Reset.
import { chapters, locations, stations } from './data/story.js';
import { people, gifts } from './data/gifts.js';
import { state, apply, save, reset, replaceState, emit } from './state.js';
import { el, toast, ask, openModal, closeModal } from './ui.js';
import { runStation, completeStation, runGame } from './engine.js';
import { puzzles } from './data/puzzles.js';
import { minigames } from './minigames/index.js';
import { selfcheck } from './selfcheck.js';
import { playIntro } from './scenes/intro.js';
import { scrollToLoc, endTour } from './world.js';
import * as dialog from './dialog.js';
import { isFreed, relock, opensAt } from './sperre.js';
import { sperre } from './data/sperre.js';

let panel, checkResult = null;

export function init() {
  const btn = el('<button id="admin-btn" title="Spielleitung">🎅 Spielleitung</button>');
  document.body.append(btn);
  btn.onclick = () => (panel.classList.contains('hidden') ? show() : hide());
  panel = el('<div id="admin" class="hidden"></div>');
  document.body.append(panel);
  panel.addEventListener('click', onClick);
  panel.addEventListener('change', onChange);
  const problems = selfcheck();
  if (problems.length) console.warn('Frostwinkel-Selbsttest:', problems.map((p) => `${p.level}: ${p.m}`).join('\n'));
}

function show() { render(); panel.classList.remove('hidden'); openModal('admin'); }
function hide() { panel.classList.add('hidden'); closeModal('admin'); }
/** Panel zu und Bühne frei (Titelbild/Intro weg), bevor eine Station, ein Rätsel oder ein Dialog startet */
function stage() { hide(); emit('admin:stage'); }

function render() {
  panel.innerHTML = `
    <div class="adm-head"><h2>Spielleitung</h2><button class="close" data-act="close">✕</button></div>
    <p class="adm-note">Nur für Tobi. Alles hier ändert den Spielstand sofort.</p>
    <section><h3>Kapitel</h3><div class="adm-row">
      ${chapters.map((c) => `<button class="${state.chapter === c.id ? 'on' : ''}" data-act="chapter" data-v="${c.id}">${c.title}</button>`).join('')}
    </div></section>
    <section><h3>Geschenke <small>(Haken = gefunden)</small></h3><div class="adm-gifts">
      ${gifts.map((g) => `<label style="--pc:${people[g.person].color}"><input type="checkbox" data-gift="${g.id}" ${state.gifts[g.id] ? 'checked' : ''}>
        <b>${g.id}</b> ${people[g.person].name}: ${g.title}
        <button data-act="station" data-v="${g.id}" title="Station starten">▶</button>
        <button data-act="reward" data-v="${g.id}" title="Belohnung zeigen">🎁</button></label>`).join('')}
    </div></section>
    <section><h3>Orte</h3><div class="adm-row">
      ${locations.map((l) => `<button class="${state.unlocked.includes(l.id) ? 'on' : ''}" data-act="loc" data-v="${l.id}">${l.name}</button>`).join('')}
      <button data-act="unlock-all">Alle freischalten</button>
    </div></section>
    <section><h3>Stationen testen <small>(ohne Belohnung, Spielstand bleibt gleich)</small></h3><div class="adm-row">
      ${Object.entries(stations).filter(([, st]) => st.game !== 'test').map(([id, st]) =>
        `<button data-act="try" data-v="${id}">${id}: ${st.puzzle ? puzzles[st.puzzle]?.title : st.opts?.title || minigames[st.game]?.name.split(':')[0]}</button>`).join('')}
    </div></section>
    <section><h3>Rätsel-Vorlagen <small>(noch nicht in der Story)</small></h3><div class="adm-row">
      ${Object.entries(puzzles).filter(([id]) => !Object.values(stations).some((st) => st.puzzle === id))
        .map(([id, p]) => `<button data-act="puzzle" data-v="${id}">${p.title}</button>`).join('')}
    </div></section>
    <section><h3>Selbsttest <small>(prüft Story-Daten, Verzeichnisse, Grafik)</small></h3>
      <div class="adm-row"><button data-act="check">Jetzt prüfen</button></div>
      ${checkResult ? `<ul class="adm-check">${checkResult.length ? checkResult.map((r) => `<li class="${r.level === 'Fehler' ? 'bad' : ''}"><b>${r.level}:</b> ${r.m}</li>`).join('') : '<li class="ok">Alles in Ordnung ✓</li>'}</ul>` : ''}
    </section>
    <section><h3>Sperre bis Heiligabend <small>(${sperre.aktiv ? `offen ab ${opensAt().toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}` : 'ausgeschaltet'})</small></h3><div class="adm-row">
      <span class="adm-state">${isFreed() ? 'Dieses Gerät ist per Passwort freigeschaltet.' : 'Dieses Gerät sieht ohne ?admin die Sperre.'}</span>
      ${isFreed() ? '<button data-act="relock">Sperre wieder an</button>' : ''}
    </div></section>
    <section><h3>Sonstiges</h3><div class="adm-row">
      <button data-act="print">Etiketten drucken</button>
      <button data-act="intro">Intro abspielen</button>
      <button data-act="intro-dialog">Intro-Dialog</button>
      <button data-act="export">Spielstand kopieren</button>
      <button data-act="import">Spielstand einfügen</button>
      <button data-act="reset" class="danger">Alles zurücksetzen</button>
    </div></section>`;
}

async function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const v = b.dataset.v;
  switch (b.dataset.act) {
    case 'close': hide(); return;
    case 'print': window.open('print.html', '_blank'); return;
    case 'chapter': apply(`chapter:${v}`); break;
    case 'loc':
      if (state.unlocked.includes(v)) apply(`lock:${v}`); else apply(`unlock:${v}`);
      scrollToLoc(v);
      break;
    case 'unlock-all': locations.forEach((l) => apply(`unlock:${l.id}`)); endTour(); break;
    case 'station': stage(); if (stations[v]) await runStation(v); return;
    case 'reward': stage(); await completeStation(v); return;
    case 'puzzle': stage(); await runGame(puzzles[v].game || 'quiz', puzzles[v]); return;
    case 'try': {
      stage();
      const st = stations[v];
      if (st.puzzle) await runGame(puzzles[st.puzzle].game || 'quiz', puzzles[st.puzzle]);
      else await runGame(st.game, { ...st.opts, station: v, test: true });
      return;
    }
    case 'check': checkResult = selfcheck(); break;
    case 'intro': stage(); await playIntro(); return;
    case 'intro-dialog': stage(); scrollToLoc('absturz'); await dialog.play('intro'); return;
    case 'export':
      try { await navigator.clipboard.writeText(JSON.stringify(state)); toast('Spielstand in die Zwischenablage kopiert.'); }
      catch { prompt('Spielstand:', JSON.stringify(state)); }
      return;
    case 'import': {
      const txt = prompt('Spielstand (JSON) einfügen:');
      if (!txt) return;
      try { replaceState(JSON.parse(txt)); toast('Spielstand geladen.'); } catch { toast('Das war kein gültiger Spielstand.', { kind: 'warn' }); }
      break;
    }
    case 'relock': relock(); toast('Sperre auf diesem Gerät wieder an (ohne ?admin).'); break;
    case 'reset':
      if (await ask('Wirklich den kompletten Spielstand löschen?', 'Ja, löschen')) { reset(); location.href = location.pathname + '?admin'; }
      return;
  }
  render();
}

function onChange(e) {
  const id = e.target.dataset.gift;
  if (!id) return;
  apply(e.target.checked ? `gift:${id}` : `ungift:${id}`);
  save();
  emit('change', { type: 'admin' });
}
