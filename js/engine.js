// Spielablauf: Klicks auf Figuren → Dialoge, Stationen (Rätsel/Minispiele) → Belohnung.
import { hotspots, stations } from './data/story.js';
import { check, apply, on, emit } from './state.js';
import * as dialog from './dialog.js';
import * as reward from './reward.js';
import { el, openModal, closeModal } from './ui.js';

let busy = false;

export function init() {
  on('interact', interact);
  on('station', (id) => runStation(id));
}

export async function interact(id) {
  if (busy) return;
  const def = hotspots[id];
  if (!def) return;
  const entry = (def.talk || []).find((t) => check(t.if));
  if (!entry) return;
  busy = true;
  emit('sfx', 'click');
  try { await dialog.play(entry.dialog); } finally { busy = false; }
}

/**
 * Startet eine Station. Minispiel-Module liegen in js/minigames/<game>.js und exportieren:
 *   export async function start(host, opts) → true (geschafft) / false (abgebrochen)
 * host ist ein leeres Vollbild-Element, opts enthält station-spezifische Daten aus story.js.
 */
export async function runStation(id) {
  const st = stations[id];
  if (!st) { console.warn('Station fehlt', id); return; }
  const host = el('<div class="overlay minigame"><div class="mg-host"></div></div>');
  document.body.append(host);
  openModal('minigame');
  let ok = false;
  try {
    const mod = await import(`./minigames/${st.game}.js`);
    ok = await mod.start(host.querySelector('.mg-host'), { ...st.opts, station: id });
  } catch (err) {
    console.error(err);
  }
  host.remove();
  closeModal('minigame');
  if (ok) await completeStation(id);
}

export async function completeStation(id) {
  const st = stations[id];
  if (!st) return;
  apply(`gift:${st.gift}`);
  await reward.show(st.gift);
  (st.done || []).forEach(apply);
  if (st.after) await dialog.play(st.after);
}
