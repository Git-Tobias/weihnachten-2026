// Dialogsystem: Porträt, Name, Schreibmaschinen-Text, Antwortoptionen, Aktionen.
import { characters, dialogs } from './data/story.js';
import { apply, check, emit } from './state.js';
import { $, el, openModal, closeModal } from './ui.js';

let root, portrait, nameEl, textEl, choicesEl, nextEl;
let advance = null; // aktueller "weiter"-Callback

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
    if (root.classList.contains('hidden')) return;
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
      clearInterval(timer);
      textEl.textContent = text;
      resolve();
    };
    const timer = setInterval(() => {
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

/** Spielt einen Dialog (ID aus story.js oder Zeilen-Array). Resolved, wenn er endet. */
export async function play(idOrLines) {
  const lines = typeof idOrLines === 'string' ? dialogs[idOrLines] : idOrLines;
  if (!lines) { console.warn('Dialog fehlt', idOrLines); return; }
  openModal('dialog');
  root.classList.remove('hidden');
  requestAnimationFrame(() => root.classList.add('in'));
  const after = [];
  let i = 0, guard = 0;
  const jump = (label) => { const k = lines.findIndex((l) => l.label === label); i = k >= 0 ? k : lines.length; };
  while (i < lines.length && guard++ < 500) {
    const line = lines[i];
    if (line.if && !line.text && line.goto) { if (check(line.if)) { jump(line.goto); continue; } i++; continue; }
    if (line.end) break;
    if (line.text) {
      setSpeaker(line.who);
      await typeLine(line.text);
      (line.do || []).forEach((a) => (a.startsWith('station:') ? after.push(a) : apply(a)));
      if (line.choices) {
        const c = await showChoices(line.choices);
        (c.do || []).forEach((a) => (a.startsWith('station:') ? after.push(a) : apply(a)));
        if (c.goto) { jump(c.goto); continue; }
        i++; continue;
      }
      await waitAdvance();
    } else {
      (line.do || []).forEach((a) => (a.startsWith('station:') ? after.push(a) : apply(a)));
    }
    if (line.goto) { jump(line.goto); continue; }
    i++;
  }
  root.classList.remove('in');
  await new Promise((r) => setTimeout(r, 200));
  root.classList.add('hidden');
  closeModal('dialog');
  advance = null;
  after.forEach(apply); // Stationen erst nach dem Dialog starten
}

export const isActive = () => !root.classList.contains('hidden');
