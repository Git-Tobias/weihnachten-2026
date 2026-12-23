// Gemeinsame Bausteine für Rätsel und Minispiele.
import { el } from '../ui.js';
import { characters } from '../data/characters.js';
import { emit } from '../state.js';

/** Vergleichbare Form einer Antwort: klein, ohne Akzente/Satzzeichen/Leerzeichen, ä→ae usw. */
export function normalize(s) {
  return String(s).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/** Karte mit Kopf (Figur + Titel), Inhalt und Fußzeile. Liefert die Teile zurück. */
export function frame(host, { title, who, onCancel }) {
  const ch = who ? characters[who] : null;
  const card = el(`<div class="mg-card pop">
    <header class="mg-head">
      ${ch?.portrait ? `<svg class="mg-portrait" viewBox="0 0 200 200"><use href="#${ch.portrait}"/></svg>` : ''}
      <h2></h2>
      <button class="mg-cancel" title="Später weiterknobeln">Später</button>
    </header>
    <div class="mg-body"></div>
    <footer class="mg-foot"></footer></div>`);
  card.querySelector('h2').textContent = title || '';
  card.querySelector('.mg-cancel').onclick = () => {
    if (card.classList.contains('solved')) return; // schon geschafft: Der Sieg läuft gerade noch aus
    emit('sfx', 'click');
    onCancel?.();
  };
  host.append(card);
  return { card, body: card.querySelector('.mg-body'), foot: card.querySelector('.mg-foot') };
}

/** Tipp-Leiste: 3 Tipps nacheinander, danach „Lösung zeigen“. onSolution wird beim Notausgang gerufen,
 *  onHint(n) bei jedem Tipp (n = 1, 2, 3) – damit kann ein Minispiel z. B. Teile festschrauben. */
export function hints(container, list, solution, onSolution, onHint) {
  const box = el('<div class="mg-hints"><div class="mg-hint-list"></div><button class="btn btn-ghost mg-hint-btn"></button></div>');
  const listEl = box.querySelector('.mg-hint-list');
  const btn = box.querySelector('.mg-hint-btn');
  let shown = 0;
  const label = () => {
    btn.textContent = shown < list.length ? `Tipp ${shown + 1} von ${list.length}` : 'Lösung zeigen';
  };
  btn.onclick = () => {
    emit('sfx', 'note');
    if (shown < list.length) {
      const h = el('<p class="mg-hint"></p>');
      h.textContent = `💡 ${list[shown++]}`;
      listEl.append(h);
      label();
      onHint?.(shown);
    } else {
      const h = el('<p class="mg-hint mg-solution"></p>');
      h.textContent = `🎁 Lösung: ${solution}`;
      listEl.append(h);
      btn.remove();
      onSolution?.();
    }
  };
  label();
  container.append(box);
  return { get used() { return shown; } };
}

/** Erleichterung für Minispiele: nach `after` Fehlversuchen wird `level` erhöht (0 = normal). */
export function assist(after = 3) {
  let fails = 0;
  return {
    fail() { fails++; return this.level; },
    get fails() { return fails; },
    get level() { return Math.floor(fails / after); },
  };
}

/** Zeit als „1:07“ (Minuten:Sekunden) */
export const mmss = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function shake(node) {
  node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake');
}
