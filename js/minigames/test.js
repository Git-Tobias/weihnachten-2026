// Vorlage für Minispiele / Rätsel. Jedes Minispiel ist ein eigenes Modul mit:
//   export async function start(host, opts) → Promise<boolean>
// host: leeres Element im Vollbild-Overlay; opts: Daten aus story.js (stations[id].opts).
// true = geschafft (Belohnung folgt), false = abgebrochen.
// Dieses Test-Modul wird nur von der Spielleiter-Seite genutzt.
import { el } from '../ui.js';

export function start(host, opts) {
  return new Promise((resolve) => {
    const card = el(`<div class="card pop" style="max-width:520px;text-align:center">
      <h2>Test-Station</h2><p>Station <b>${opts.station}</b>. Hier kommt in den nächsten Etappen das echte Rätsel hin.</p>
      <div class="row"><button class="btn btn-ghost" data-r="0">Abbrechen</button><button class="btn" data-r="1">Geschafft!</button></div></div>`);
    host.append(card);
    card.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]');
      if (b) resolve(b.dataset.r === '1');
    });
  });
}
