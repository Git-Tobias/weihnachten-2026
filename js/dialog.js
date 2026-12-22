// Dialogsystem: Porträt, Name, Schreibmaschinen-Text, Antwortoptionen, Aktionen.
import { characters, dialogs } from './data/story.js';
import { apply, check, emit, holdSave, releaseSave } from './state.js';
import { $, el, openModal, closeModal, isVeiled } from './ui.js';

let root, portrait, nameEl, textEl, choicesEl, nextEl;
let advance = null; // aktueller "weiter"-Callback
let typer = 0;      // Schreibmaschinen-Takt
let stop = null;    // bricht den laufenden Dialog ab (siehe cancel)

export function init() {
  root = el(`<div id="dialog" class="hidden" role="dialog" aria-live="polite">
    <div class="dlg-portrait"><svg viewBox="0 0 200 200"><use href=""/></svg></div>
    <div class="dlg-box">
      <div class="dlg-name"></div>
      <div class="dlg-text"></div>
      <div class="dlg-choices"></div>
      <div class="dlg-next">▼</div>
    </div></div>`);
  document.body.append(root);
  portrait = $('.dlg-portrait', root);
  nameEl = $('.dlg-name', root);
  textEl = $('.dlg-text', root);
  choicesEl = $('.dlg-choices', root);
  nextEl = $('.dlg-next', root);

  root.addEventListener('click', (e) => {
    if (e.target.closest('.dlg-choice')) return;
    advance?.();
  });
  window.addEventListener('keydown', (e) => {
    // Notizbuch, Tafel oder Titelbild liegen über dem Gespräch: Tasten gehören dann nicht dem Dialog
    if (root.classList.contains('hidden') || e.repeat || isVeiled()) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance?.(); }
    const n = parseInt(e.key, 10);
    if (n >= 1) choicesEl.querySelectorAll('.dlg-choice')[n - 1]?.click();
  });
}

function typeLine(text) {
  return new Promise((resolve) => {
    textEl.textContent = '';
    nextEl.classList.remove('show');
    let i = 0, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(typer);
      textEl.textContent = text;
      resolve();
    };
    clearInterval(typer);
    typer = setInterval(() => {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i % 3 === 0 && text[i - 1] !== ' ') emit('sfx', 'type');
      if (i >= text.length) finish();
    }, 24);
    advance = finish;
  });
}

function waitAdvance() {
  return new Promise((resolve) => {
    nextEl.classList.add('show');
    advance = () => { advance = null; emit('sfx', 'click'); resolve(); };
  });
}

function showChoices(choices) {
  return new Promise((resolve) => {
    choicesEl.innerHTML = '';
    choices.filter((c) => check(c.if)).forEach((c, i) => {
      const b = el(`<button class="dlg-choice"><span class="num">${i + 1}</span></button>`);
      b.append(document.createTextNode(c.text));
      b.addEventListener('click', () => { emit('sfx', 'click'); choicesEl.innerHTML = ''; resolve(c); });
      choicesEl.append(b);
    });
    advance = null;
  });
}

function setSpeaker(who) {
  const ch = characters[who] || characters.info;
  nameEl.textContent = ch.name;
  nameEl.classList.toggle('hidden', !ch.name);
  root.classList.toggle('no-portrait', !ch.portrait);
  if (ch.portrait) {
    const use = portrait.querySelector('use');
    if (use.getAttribute('href') !== `#${ch.portrait}`) {
      use.setAttribute('href', `#${ch.portrait}`);
      portrait.classList.remove('pop'); void portrait.offsetWidth; portrait.classList.add('pop');
    }
  }
}

/** Fragerunde erkennen: Alle Antworten springen per goto nach vorn, die hinterste Sprungmarke ist der Hauptweg,
 *  die anderen sind Nebenfragen (kurze Abschnitte nur aus Textzeilen, die bisher in den Hauptweg „durchgefallen“ sind).
 *  Liefert { main, side: [{ choice, start, back }] } oder null. */
export function questionRound(lines, at) {
  const cs = lines[at]?.choices;
  if (!cs || cs.length < 2) return null;
  if (!cs.every((c) => c.goto && !c.if && !(c.do || []).some((a) => a.startsWith('station:')))) return null;
  const pos = cs.map((c) => lines.findIndex((l) => l.label === c.goto));
  if (pos.some((k) => k <= at) || new Set(pos).size !== pos.length) return null;
  const sorted = [...pos].sort((a, b) => a - b);
  const side = [];
  for (let n = 0; n < sorted.length - 1; n++) {
    const body = lines.slice(sorted[n], sorted[n + 1]);
    if (!body.length || body.some((l) => l.choices || l.end || l.goto || !l.text)) return null;
    side.push({ choice: cs[pos.indexOf(sorted[n])], start: sorted[n], back: sorted[n + 1] - 1 });
  }
  return { main: sorted.at(-1), side };
}

const WEITER = { text: 'Alles klar, weiter.' };

/** Laufendes Gespräch sofort beenden (Neubeginn, Spielleitung). Offene Aktionen und Stationen entfallen. */
export function cancel() { stop?.(); }

/** Spielt einen Dialog (ID aus story.js oder Zeilen-Array). Resolved, wenn er endet.
 *  Nebenfragen (siehe questionRound) bleiben wählbar: Nach der Antwort kommt man zurück zur Auswahl. Wählt man gleich
 *  den Hauptweg, wandern offene Nebenfragen zur nächsten Auswahl im Dialog bzw. ans Ende („Alles klar, weiter.“).
 *  Gespeichert wird erst am Ende (holdSave). onEnd läuft direkt davor. */
export async function play(idOrLines, { onEnd } = {}) {
  const lines = typeof idOrLines === 'string' ? dialogs[idOrLines] : idOrLines;
  if (!lines) { console.warn('Dialog fehlt', idOrLines); onEnd?.(); return; }
  cancel(); // nie zwei Gespräche gleichzeitig
  let stopped = false, interrupt;
  const stopSignal = new Promise((r) => { interrupt = r; });
  const until = (p) => Promise.race([p, stopSignal]);
  const close = () => {
    stop = null;
    advance = null;
    root.classList.add('hidden');
    closeModal('dialog');
    onEnd?.();
    releaseSave();
  };
  stop = () => { stopped = true; clearInterval(typer); choicesEl.innerHTML = ''; root.classList.remove('in'); close(); interrupt(); };
  holdSave();
  openModal('dialog');
  root.classList.remove('hidden');
  requestAnimationFrame(() => root.classList.add('in'));
  const after = [];
  const act = (list) => (list || []).forEach((a) => (a.startsWith('station:') ? after.push(a) : apply(a)));
  const find = (label) => { const k = lines.findIndex((l) => l.label === label); return k >= 0 ? k : lines.length; };
  let i = 0, guard = 0;
  let open = [];    // offene Nebenfragen [{ choice, start, back }]
  let ret = null;   // nach einer Nebenfrage zurück zu: { menu: Zeile mit der Auswahl, back: letzte Zeile der Nebenfrage }

  // Eigene Antworten einer Zeile (ohne ihre Nebenfragen); null = Zeile hat keine Auswahl
  const own = (k) => {
    const l = lines[k];
    if (!l?.choices) return null;
    const q = questionRound(lines, k);
    const sideChoices = q ? q.side.map((x) => x.choice) : [];
    return l.choices.filter((c) => check(c.if) && !sideChoices.includes(c));
  };
  // Endet der Dialog nach Zeile k? (ohne Aktionen auszuführen nachsehen)
  const endsAfter = (k) => {
    let n = lines[k].goto ? find(lines[k].goto) : k + 1;
    for (let g = 0; g < 50 && n < lines.length; g++) {
      const l = lines[n];
      if (l.end) return true;
      if (l.text) return false;
      if (l.if && l.goto) n = check(l.if) ? find(l.goto) : n + 1;
      else if (l.goto) n = find(l.goto);
      else n++;
    }
    return n >= lines.length;
  };

  while (i < lines.length && guard++ < 500) {
    const line = lines[i];
    if (line.if && !line.text && line.goto) { i = check(line.if) ? find(line.goto) : i + 1; continue; }
    if (line.end) break;
    if (!line.text) { act(line.do); i = line.goto ? find(line.goto) : i + 1; continue; }

    setSpeaker(line.who);
    await until(typeLine(line.text));
    if (stopped) return;
    act(line.do);

    // Welche Auswahl gehört zu dieser Zeile?
    let menu = null;
    if (line.choices) {
      menu = i;
      const q = questionRound(lines, i);
      if (q) open = [...open, ...q.side.filter((x) => !open.some((o) => o.choice === x.choice))];
    } else if (ret && i === ret.back) menu = ret.menu;                    // Nebenfrage zu Ende: zurück zur Auswahl
    else if (open.length && endsAfter(i)) menu = -1;                       // letzte Zeile: offene Nebenfragen anbieten
    if (menu === null) { await until(waitAdvance()); if (stopped) return; i = line.goto ? find(line.goto) : i + 1; continue; }

    const mine = menu >= 0 ? own(menu) : [WEITER];
    const sideOrder = menu >= 0 && lines[menu].choices ? lines[menu].choices : [];
    // Reihenfolge: Nebenfragen dieser Zeile an ihrer Stelle, mitgebrachte Nebenfragen davor
    const here = sideOrder.filter((c) => open.some((o) => o.choice === c) || mine.includes(c));
    const carried = open.filter((o) => !sideOrder.includes(o.choice)).map((o) => o.choice);
    const c = await until(showChoices([...carried, ...here, ...(menu === -1 ? mine : mine.filter((m) => !here.includes(m)))]));
    if (stopped) return;
    act(c.do);
    const side = open.find((o) => o.choice === c);
    if (side) {
      open = open.filter((o) => o !== side);
      ret = { menu, back: side.back };
      i = side.start;
      continue;
    }
    ret = null;
    if (c === WEITER) break;
    if (menu !== i) { // Antwort einer früheren Auswahlzeile: von dort aus weiter
      i = c.goto ? find(c.goto) : menu + 1;
      continue;
    }
    i = c.goto ? find(c.goto) : i + 1;
  }
  root.classList.remove('in');
  await new Promise((r) => setTimeout(r, 200));
  if (stopped) return;
  close();
  after.forEach(apply); // Stationen erst nach dem Dialog starten
}

export const isActive = () => !root.classList.contains('hidden');
