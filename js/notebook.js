// Notizbuch: sammelt Hinweise aus der Story.
import { notes } from './data/story.js';
import { state, on } from './state.js';
import { el, openModal, closeModal, toast } from './ui.js';

let panel, list, unread = 0;

export function init() {
  panel = el(`<div id="notebook" class="overlay hidden"><div class="panel notebook pop">
    <button class="close" aria-label="Schließen">✕</button>
    <h2>Notizbuch</h2><div class="nb-list"></div></div></div>`);
  document.body.append(panel);
  list = panel.querySelector('.nb-list');
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.close')) close(); });
  on('note', (id) => {
    unread++;
    badge();
    toast(`Neuer Hinweis im Notizbuch: ${notes[id]?.title || id}`, { kind: 'note' });
  });
  on('change', (c) => { if (c.type === 'reset' || c.type === 'replace') { unread = 0; badge(); } });
}

function badge() {
  const b = document.querySelector('#btn-notebook .badge');
  if (b) { b.textContent = unread; b.classList.toggle('show', unread > 0); }
}

function render() {
  if (!state.notes.length) {
    list.innerHTML = '<p class="empty">Noch keine Hinweise. Sprecht mit den Leuten im Dorf!</p>';
    return;
  }
  list.innerHTML = '';
  [...state.notes].reverse().forEach((id, i) => {
    const n = notes[id];
    if (!n) return;
    const item = el(`<article class="nb-item${i < unread ? ' new' : ''}"><h3></h3><p></p></article>`);
    item.querySelector('h3').textContent = n.title;
    item.querySelector('p').textContent = n.text;
    list.append(item);
  });
}

export function open() {
  render();
  unread = 0; badge();
  panel.classList.remove('hidden');
  openModal('notebook');
}
export function close() { panel.classList.add('hidden'); closeModal('notebook'); }
export const toggle = () => (panel.classList.contains('hidden') ? open() : close());
