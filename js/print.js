// Etiketten-Seite (print.html): 9 Etiketten aus js/data/gifts.js, gleiche Symbole, Titel und Farben wie die Belohnungskarten.
// Ohne Namen (Tobi): Wer welches Geschenk bekommt, verrät erst das Spiel. Die Farbe zeigt nur die Person.
import { people, gifts } from './data/gifts.js';
import { symbolSvg } from './art/symbols.js';

const sheet = document.getElementById('sheet');

sheet.innerHTML = gifts.map((g) => {
  const p = people[g.person];
  return `<div class="cut"><article class="label" data-gift="${g.id}" style="--pc:${p.color};--pl:${p.light};--pd:${p.dark}">
    <div class="lb-symbol">${symbolSvg(g.symbol, p.color)}</div>
    <div class="lb-title">„${g.title}“</div>
    <div class="lb-foot">Frostwinkel · Heiligabend</div>
  </article></div>`;
}).join('');

const toggle = (id, cls) => {
  const box = document.getElementById(id);
  const upd = () => sheet.classList.toggle(cls, !box.checked);
  box.addEventListener('change', upd);
  upd();
};
toggle('opt-title', 'no-title');
document.getElementById('print').addEventListener('click', () => window.print());
