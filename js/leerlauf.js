// Leerlauf-Hinweis: Nach 2 Minuten ohne Fortschritt pulsiert die nächste Figur mit „!“ stärker, und ihr Ort blinkt in der Ortsleiste.
// Gezählt wird nur, solange die Welt frei zu sehen ist (nicht in Gesprächen, Rätseln, beim Auspacken oder im Hintergrund).
// Jeder Fortschritt (Ort, Notiz, Geschenk, Flag …) stellt die Uhr zurück.
import { state, on } from './state.js';
import { anyModal, toast } from './ui.js';
import { locations } from './data/locations.js';

const AFTER = 120; // Sekunden
let still = 0;

function reset() {
  still = 0;
  document.querySelectorAll('#world-svg.nudge, #placebar .hint').forEach((n) => n.classList.remove('nudge', 'hint'));
}

function hint() {
  const next = [...document.querySelectorAll('#world-svg .loc:not(.locked) .hs.attention:not(.gone)')];
  if (!next.length) return;
  document.getElementById('world-svg').classList.add('nudge');
  const ids = new Set(next.map((g) => g.closest('.loc').dataset.loc));
  ids.forEach((id) => document.querySelector(`#placebar .place[data-loc="${id}"]`)?.classList.add('hint'));
  const visible = next.some((g) => { const r = g.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; });
  if (!visible) toast(`Weiter geht’s hier: ${locations.filter((l) => ids.has(l.id)).map((l) => l.name).join(', ')}`, { kind: 'note', ms: 7000 });
}

export function init() {
  on('change', reset);
  setInterval(() => {
    if (!state.started || anyModal() || document.hidden) return;
    if (++still === AFTER) hint();
  }, 1000);
}
