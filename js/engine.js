// Spielablauf: Klicks auf Figuren → Dialoge, Stationen (Rätsel/Minispiele) → Belohnung.
import { hotspots, stations } from './data/story.js';
import { puzzles } from './data/puzzles.js';
import { load } from './minigames/index.js';
import { state, save, check, apply, on, emit } from './state.js';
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
  let id2 = (def.talk || []).find((t) => check(t.if))?.dialog;
  if (!id2 && def.cycle?.length) {
    // Nebenfiguren: bei jedem Klick der nächste Spruch
    const n = state.counters[id] || 0;
    id2 = def.cycle[n % def.cycle.length];
    state.counters[id] = n + 1;
    save();
  }
  if (!id2) return;
  busy = true;
  emit('sfx', 'click');
  try { await dialog.play(id2); } finally { busy = false; }
}

/** Spielt ein Minispiel/Rätsel im Vollbild-Overlay. Liefert true (geschafft) oder false. */
export async function runGame(game, opts = {}) {
  const host = el('<div class="overlay minigame"><div class="mg-host"></div></div>');
  document.body.append(host);
  openModal('minigame');
  let ok = false;
  try {
    const mod = await load(game);
    ok = await mod.start(host.querySelector('.mg-host'), opts);
  } catch (err) {
    console.error(err);
  }
  host.remove();
  closeModal('minigame');
  return ok;
}

/**
 * Startet eine Station aus story.js. Entweder { puzzle: 'id' } (Rätsel aus puzzles.js; mit
 * `game` im Rätsel spielt es ein eigenes Modul, z. B. das Zahlenschloss)
 * oder { game: 'modul', opts: {...} } (Minispiel aus js/minigames/index.js).
 */
export async function runStation(id) {
  const st = stations[id];
  if (!st) { console.warn('Station fehlt', id); return; }
  if (st.before) await dialog.play(st.before);
  const ok = st.puzzle
    ? await runGame(puzzles[st.puzzle].game || 'quiz', puzzles[st.puzzle])
    : await runGame(st.game, { ...st.opts, station: id });
  if (ok) await completeStation(id);
}

export async function completeStation(id) {
  const st = stations[id];
  if (!st) return;
  // Zwischen-Rätsel haben kein Geschenk, sie schalten nur etwas frei (done)
  if (st.gift) {
    apply(`gift:${st.gift}`);
    await reward.show(st.gift);
  }
  (st.done || []).forEach(apply);
  if (st.after) await dialog.play(st.after);
}
