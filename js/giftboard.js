// Geschenke-Tafel: 9 Felder, je Person 3. Zeigt, welche Geschenke schon geöffnet werden dürfen.
import { people, gifts } from './data/gifts.js';
import { symbolSvg } from './art/symbols.js';
import { state, on } from './state.js';
import { el, openModal, closeModal } from './ui.js';

let panel, grid;

export function init() {
  panel = el(`<div id="giftboard" class="overlay hidden"><div class="panel board pop">
    <button class="close" aria-label="Schließen">✕</button>
    <h2>Geschenke-Tafel</h2><p class="sub">Wer darf welches Geschenk öffnen? Achtet auf Farbe und Symbol!</p>
    <div class="board-grid"></div></div></div>`);
  document.body.append(panel);
  grid = panel.querySelector('.board-grid');
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.close')) close(); });
  on('change', updateCount);
  updateCount();
}

export const doneCount = () => gifts.filter((g) => state.gifts[g.id]).length;

function updateCount() {
  const c = document.querySelector('#btn-board .count');
  if (c) c.textContent = `${doneCount()}/9`;
}

function render() {
  grid.innerHTML = '';
  Object.entries(people).forEach(([pid, p]) => {
    const col = el(`<div class="board-col" style="--pc:${p.color};--pl:${p.light}"><h3>${p.name}</h3></div>`);
    gifts.filter((g) => g.person === pid).forEach((g) => {
      const done = !!state.gifts[g.id];
      col.append(el(`<div class="slot ${done ? 'done' : ''}">
        <div class="slot-icon">${done ? symbolSvg(g.symbol, p.color) : '<span>?</span>'}</div>
        <div class="slot-title">${done ? g.title : 'noch verschollen'}</div></div>`));
    });
    grid.append(col);
  });
}

export function open() { render(); panel.classList.remove('hidden'); openModal('board'); }
export function close() { panel.classList.add('hidden'); closeModal('board'); }
export const toggle = () => (panel.classList.contains('hidden') ? open() : close());
