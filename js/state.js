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
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch { return null; }
}

export const state = load() || defaultState();

let saveTimer = 0;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* voll/privat */ }
  }, 50);
}

export function hasSave() { return !!localStorage.getItem(KEY) && state.started; }

export function reset() {
  localStorage.removeItem(KEY);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, defaultState());
  emit('change', { type: 'reset' });
}

export function replaceState(obj) {
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, defaultState(), obj);
  save();
  emit('change', { type: 'replace' });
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
