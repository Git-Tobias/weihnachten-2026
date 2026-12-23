// Spielstand (localStorage), Bedingungen, Aktionen und ein kleiner Event-Bus.

const KEY = 'frostwinkel.save.v1';
const listeners = {};

export function on(evt, fn) { (listeners[evt] ||= []).push(fn); }
export function emit(evt, data) { (listeners[evt] || []).forEach((fn) => fn(data)); }

export const defaultState = () => ({
  v: 1,
  started: false,
  chapter: 0,
  flags: {},
  notes: [],
  gifts: {},          // { m1: true, … } = Geschenk freigeschaltet
  unlocked: ['absturz'],
  scroll: 0,          // letzte Position in der Welt (Weltkoordinaten)
  counters: {},       // wie oft eine Nebenfigur schon geredet hat
  records: {},        // Bestwerte fürs Finale: rennen (ms, kleiner ist besser), serie (Badminton, größer ist besser)
  pending: null,      // geschaffte Station, deren Belohnung/Dialog noch läuft (engine.js holt sie nach dem Neuladen nach)
});

/** Gespeichertes zurechtrücken: fehlende oder falsche Felder bekommen den Startwert (alter/beschädigter Spielstand) */
function clean(obj) {
  const def = defaultState();
  const res = { ...def, ...obj };
  for (const k of ['flags', 'gifts', 'counters', 'records']) if (!res[k] || typeof res[k] !== 'object' || Array.isArray(res[k])) res[k] = def[k];
  for (const k of ['notes', 'unlocked']) if (!Array.isArray(res[k])) res[k] = def[k];
  if (!Number.isFinite(res.chapter)) res.chapter = 0;
  if (!Number.isFinite(res.scroll)) res.scroll = 0;
  return res;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return clean(JSON.parse(raw));
  } catch { return null; }
}

export const state = load() || defaultState();

let saveTimer = 0, holds = 0, dirty = false;
function write() {
  clearTimeout(saveTimer);
  saveTimer = 0;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* voll/privat */ }
}
export function save() {
  if (holds) { dirty = true; return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(write, 50);
}

/** Speichern anhalten, solange ein Dialog läuft: Wird mittendrin neu geladen, steht der Spielstand wie vor dem Gespräch,
 *  und man spricht die Figur einfach noch einmal an. Sonst wäre z. B. das „!“ weg, der neue Ort aber noch zu. */
export function holdSave() { if (saveTimer) write(); holds++; }
export function releaseSave() {
  holds = Math.max(0, holds - 1);
  if (!holds && dirty) { dirty = false; write(); }
}
// Tab zu, Laptop zu, Neuladen: Was noch in der Warteschleife steht, sofort schreiben (?. weil tools/check.mjs die Datei ohne Browser lädt)
globalThis.addEventListener?.('pagehide', () => { if (saveTimer) write(); });
// Zweiter Tab (z. B. ?admin neben dem Spiel): Änderungen übernehmen, statt sie mit dem alten Stand zu überschreiben
globalThis.addEventListener?.('storage', (e) => {
  if (e.key !== KEY || !e.newValue || holds) return;
  try {
    const next = clean(JSON.parse(e.newValue));
    next.scroll = state.scroll;
    Object.assign(state, next);
    emit('change', { type: 'sync' });
  } catch { /* unlesbar: eigenen Stand behalten */ }
});

export function hasSave() {
  try { return !!localStorage.getItem(KEY) && state.started; } catch { return false; }
}

export function reset() {
  dirty = false;
  clearTimeout(saveTimer);
  saveTimer = 0;
  try { localStorage.removeItem(KEY); } catch { /* privat */ }
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, defaultState());
  emit('change', { type: 'reset' });
}

export function replaceState(obj) {
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, clean(obj));
  save();
  emit('change', { type: 'replace' });
}

/** Bestwert merken (nur, wenn er besser ist als der bisherige). lower: kleiner ist besser (Zeiten) */
export function record(key, value, { lower = false } = {}) {
  const old = state.records[key];
  if (!Number.isFinite(value) || (Number.isFinite(old) && (lower ? value >= old : value <= old))) return;
  state.records[key] = value;
  save();
}

/** Prüft eine Bedingung wie 'flag:x', '!gift:m1', 'chapter>=2', 'unlocked:markt'. Leer = wahr. */
export function check(cond) {
  if (!cond) return true;
  if (Array.isArray(cond)) return cond.every(check);
  let neg = false;
  let c = cond.trim();
  if (c.startsWith('!')) { neg = true; c = c.slice(1); }
  let res = false;
  const m = c.match(/^chapter\s*(>=|<=|==|>|<)\s*(\d+)$/);
  if (m) {
    const a = state.chapter, b = +m[2];
    res = { '>=': a >= b, '<=': a <= b, '==': a === b, '>': a > b, '<': a < b }[m[1]];
  } else {
    const [type, arg] = c.split(':');
    if (type === 'flag') res = !!state.flags[arg];
    else if (type === 'gift') res = !!state.gifts[arg];
    else if (type === 'unlocked') res = state.unlocked.includes(arg);
    else if (type === 'note') res = state.notes.includes(arg);
  }
  return neg ? !res : res;
}

/** Führt eine Aktion aus. Gibt ggf. ein "Nachfolge-Kommando" zurück (z. B. station). */
export function apply(action) {
  const [type, arg] = action.split(':');
  switch (type) {
    case 'flag': state.flags[arg] = true; break;
    case 'unflag': delete state.flags[arg]; break;
    case 'note':
      if (!state.notes.includes(arg)) { state.notes.push(arg); emit('note', arg); }
      break;
    case 'unlock':
      if (!state.unlocked.includes(arg)) { state.unlocked.push(arg); emit('unlock', arg); }
      break;
    case 'lock': state.unlocked = state.unlocked.filter((x) => x !== arg); emit('lock', arg); break;
    case 'chapter': state.chapter = +arg; emit('chapter', +arg); break;
    case 'gift': state.gifts[arg] = true; emit('gift', arg); break;
    case 'ungift': delete state.gifts[arg]; break;
    case 'station': emit('station', arg); break;
    default: console.warn('Unbekannte Aktion', action);
  }
  save();
  emit('change', { type, arg });
}
