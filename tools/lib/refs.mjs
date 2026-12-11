// Verweise, Flags, tote und doppelte Einträge in den Story-Daten (ergänzt js/selfcheck.js).
import { read, files } from './load.mjs';

const COND_TYPES = ['flag', 'gift', 'unlocked', 'note'];
const ACTIONS = ['flag', 'unflag', 'note', 'unlock', 'lock', 'station', 'gift', 'ungift', 'chapter'];
const list = (c) => (c == null ? [] : [].concat(c));

/** Alle Bedingungen und Aktionen der Story mit Fundort. */
export function collect(g) {
  const conds = [], acts = [];
  const C = (c, file, where) => list(c).forEach((x) => conds.push({ c: x, file, where }));
  const A = (a, file, where) => list(a).forEach((x) => acts.push({ a: x, file, where }));
  for (const [id, h] of Object.entries(g.hotspots)) {
    const f = g.fileOf('hotspots', id);
    C(h.attention, f, `Hotspot ${id} (attention)`);
    C(h.show, f, `Hotspot ${id} (show)`);
    (h.talk || []).forEach((t, i) => C(t.if, f, `Hotspot ${id}, talk ${i + 1}`));
  }
  (g.ticker || []).forEach((t, i) => { if (typeof t === 'object') C(t.if, 'js/data/story.js', `Ticker-Meldung ${i + 1} („${t.text}“)`); });
  for (const [id, lines] of Object.entries(g.dialogs)) {
    const f = g.fileOf('dialogs', id);
    lines.forEach((l, i) => {
      const w = `Dialog ${id}, Zeile ${i + 1}`;
      C(l.if, f, w); A(l.do, f, w);
      (l.choices || []).forEach((c, k) => { C(c.if, f, `${w}, Antwort ${k + 1}`); A(c.do, f, `${w}, Antwort ${k + 1}`); });
    });
  }
  for (const [id, s] of Object.entries(g.stations)) {
    const f = g.fileOf('stations', id);
    A(s.done, f, `Station ${id}`);
    if (s.gift) A(`gift:${s.gift}`, f, `Station ${id} (Belohnung)`);
  }
  return { conds, acts };
}

/** Code außerhalb von js/data: welche Dialoge/Flags nutzt er direkt? */
function codeRefs() {
  const dialogs = new Set(), flagsRead = new Set(), actions = [];
  for (const f of files('js').filter((x) => !x.startsWith('js/data/'))) {
    const t = read(f);
    for (const m of t.matchAll(/play\('([^']+)'\)/g)) dialogs.add(m[1]);
    for (const m of t.matchAll(/flags\.(\w+)/g)) flagsRead.add(m[1]);
    for (const m of t.matchAll(/apply\('([^']+)'\)/g)) actions.push({ a: m[1], file: f, where: 'Code' });
  }
  return { dialogs, flagsRead, actions };
}

export function checkRefs(g, R) {
  const { conds, acts: storyActs } = collect(g);
  const code = codeRefs();
  const acts = [...storyActs, ...code.actions];
  const set = { flag: new Set(), note: new Set(), unlock: new Set(g.defaultUnlocked), gift: new Set(), chapter: new Set([0]) };
  const unflagged = [];
  for (const { a, file, where } of acts) {
    const [t, arg] = a.split(':');
    if (!ACTIONS.includes(t) || arg === undefined) { R.err(file, `${where}: Aktion „${a}“ hat kein gültiges Format (typ:wert)`); continue; }
    if (t === 'unflag') unflagged.push({ arg, file, where });
    if (set[t]) set[t].add(t === 'chapter' ? +arg : arg);
  }
  const queried = { flag: new Set(code.flagsRead), note: new Set(), gift: new Set(), unlocked: new Set() };
  const chapterIds = g.chapters.map((c) => c.id);
  const missing = new Map(); // gleiche Ursache nur einmal melden: „typ:wert“ → [Fundorte]
  const miss = (k, file, where) => (missing.get(k) || missing.set(k, []).get(k)).push({ file, where });
  for (const { c, file, where } of conds) {
    const raw = c.trim().replace(/^!/, '');
    const ch = raw.match(/^chapter\s*(>=|<=|==|>|<)\s*(\d+)$/);
    if (ch) { if (!chapterIds.includes(+ch[2])) R.err(file, `${where}: Kapitel ${ch[2]} gibt es nicht`); continue; }
    const [t, arg] = raw.split(':');
    if (!COND_TYPES.includes(t) || !arg) { R.err(file, `${where}: Bedingung „${c}“ unbekannt (ist immer falsch). Erlaubt: flag:, gift:, unlocked:, note:, chapter>=n`); continue; }
    queried[t].add(arg);
    if (!set[t === 'unlocked' ? 'unlock' : t].has(arg)) miss(`${t}:${arg}`, file, where);
  }
  const WHAT = { flag: ['Flag', 'nirgends gesetzt'], note: ['Notiz', 'nie vergeben'], gift: ['Geschenk', 'von keiner Station vergeben'], unlocked: ['Ort', 'nie freigeschaltet'] };
  for (const [k, at] of missing) {
    const [t, arg] = k.split(':');
    const more = at.length > 1 ? ` (+${at.length - 1} weitere Stellen)` : '';
    R.err(at[0].file, `${WHAT[t][0]} „${arg}“ wird abgefragt, aber ${WHAT[t][1]} – ${at[0].where}${more}`);
  }
  set.flag.forEach((f) => { if (!queried.flag.has(f)) R.warn(null, `Flag „${f}“ wird gesetzt, aber nie abgefragt`); });
  unflagged.forEach(({ arg, file, where }) => { if (!set.flag.has(arg)) R.warn(file, `${where}: unflag:${arg}, aber das Flag wird nie gesetzt`); });

  // Tote Einträge
  const dialogUse = new Set(code.dialogs);
  Object.values(g.hotspots).forEach((h) => { (h.talk || []).forEach((t) => dialogUse.add(t.dialog)); (h.cycle || []).forEach((d) => dialogUse.add(d)); });
  Object.values(g.stations).forEach((s) => { dialogUse.add(s.before); dialogUse.add(s.after); });
  Object.keys(g.dialogs).forEach((d) => { if (!dialogUse.has(d)) R.warn(g.fileOf('dialogs', d), `Dialog ${d} wird nirgends verwendet`); });
  Object.keys(g.notes).forEach((n) => { if (!set.note.has(n)) R.warn(g.fileOf('notes', n), `Notiz ${n} wird nie vergeben`); });
  const never = g.locations.filter((l) => !set.unlock.has(l.id)).map((l) => l.id);
  if (never.length) R.warn('js/data/locations.js', `nie freigeschaltet: ${never.join(', ')}`);
  const started = new Set(acts.filter((x) => x.a.startsWith('station:')).map((x) => x.a.slice(8)));
  for (const [id, s] of Object.entries(g.stations)) {
    if (s.game === 'test') continue; // Platzhalter meldet der Selbsttest
    if (!started.has(id)) R.err(g.fileOf('stations', id), `Station ${id} wird von keinem Dialog gestartet (Aktion station:${id} fehlt)`);
  }
  const giftStations = {};
  Object.entries(g.stations).forEach(([id, s]) => s.gift && (giftStations[s.gift] ||= []).push(id));
  g.gifts.forEach((gf) => {
    const st = giftStations[gf.id] || [];
    if (!st.length) R.err('js/data/gifts.js', `Geschenk ${gf.id} hat keine Station`);
    if (st.length > 1) R.err('js/data/story.js', `Geschenk ${gf.id} wird von mehreren Stationen vergeben: ${st.join(', ')}`);
  });
  const usedChars = new Set(['info', ...Object.keys(g.hotspots)]);
  Object.values(g.dialogs).forEach((ls) => ls.forEach((l) => usedChars.add(l.who)));
  Object.values(g.puzzles).forEach((p) => usedChars.add(p.who));
  Object.values(g.stations).forEach((s) => usedChars.add(s.opts?.who));
  Object.keys(g.characters).forEach((c) => { if (!usedChars.has(c)) R.warn('js/data/characters.js', `Figur ${c} spricht nirgends`); });
  const usedGames = new Set(['quiz', 'test']);
  Object.values(g.stations).forEach((s) => usedGames.add(s.game));
  Object.values(g.puzzles).forEach((p) => usedGames.add(p.game));
  Object.keys(g.minigames).forEach((m) => { if (!usedGames.has(m)) R.warn('js/minigames/index.js', `Minispiel ${m} wird von keiner Station genutzt`); });
  const usedPuzzles = new Set(Object.values(g.stations).map((s) => s.puzzle));
  const templates = Object.keys(g.puzzles).filter((p) => !usedPuzzles.has(p));
  if (templates.length) R.warn('js/data/puzzles.js', `Rätsel-Vorlagen ohne Station: ${templates.join(', ')}`);

  checkDialogShape(g, R);
  checkHotspotShape(g, R);
  checkDuplicates(g, R);
}

/** Dialog-Fallen, die das Spiel stillschweigend schluckt. */
function checkDialogShape(g, R) {
  for (const [id, lines] of Object.entries(g.dialogs)) {
    const f = g.fileOf('dialogs', id);
    if (!Array.isArray(lines) || !lines.length) { R.err(f, `Dialog ${id} ist leer`); continue; }
    const seen = new Set();
    lines.forEach((l, i) => {
      const w = `Dialog ${id}, Zeile ${i + 1}`;
      if (l.label) { if (seen.has(l.label)) R.err(f, `${w}: Sprungmarke „${l.label}“ doppelt`); seen.add(l.label); }
      if (l.if && !(l.goto && !l.text)) R.err(f, `${w}: „if“ wirkt nur als { if, goto } ohne text – hier wird es ignoriert`);
      if (l.choices && !l.text) R.err(f, `${w}: Antworten ohne text werden nie angezeigt`);
      (l.choices || []).forEach((c, k) => { if (!c.text) R.err(f, `${w}, Antwort ${k + 1}: text fehlt`); });
      if (l.choices && l.choices.every((c) => !c.if) && l.goto) R.warn(f, `${w}: goto neben choices wird ignoriert`);
      const next = lines[i + 1];
      const stops = l.end || (l.goto && !l.if) || (l.choices?.length && l.choices.every((c) => c.goto && !c.if));
      if (stops && next && !next.label) R.warn(f, `Dialog ${id}, Zeile ${i + 2} ist nie erreichbar (keine Sprungmarke davor)`);
    });
  }
}

function checkHotspotShape(g, R) {
  for (const [id, h] of Object.entries(g.hotspots)) {
    const f = g.fileOf('hotspots', id);
    const talk = h.talk || [];
    const k = talk.findIndex((t) => !t.if);
    if (k >= 0 && k < talk.length - 1) R.warn(f, `Hotspot ${id}: talk ${k + 2}–${talk.length} nie erreichbar (talk ${k + 1} hat keine Bedingung)`);
    if (!talk.length && !(h.cycle || []).length) R.warn(f, `Hotspot ${id} hat weder talk noch cycle`);
    if (!h.label) R.warn(f, `Hotspot ${id}: label fehlt (Name beim Darüberfahren)`);
  }
  for (const [id, locs] of Object.entries(g.placedAt)) if (locs.length > 1) R.warn('js/art/', `Hotspot ${id} steht mehrfach in der Welt (${locs.join(', ')})`);
}

/** Doppelte Schlüssel: im selben Objekt-Literal (JS nimmt still den letzten) und beim Zusammenführen in story.js. */
function checkDuplicates(g, R) {
  for (const f of files('js/data')) {
    let block = null, seen = null;
    read(f).split('\n').forEach((line, n) => {
      const ex = line.match(/^export const (\w+)/);
      if (ex) { block = ex[1]; seen = new Set(); return; }
      const k = seen && line.match(/^ {2}(?:'([^']+)'|(\w+)):/);
      if (!k) return;
      const key = k[1] || k[2];
      if (seen.has(key)) R.err(`${f}:${n + 1}`, `Schlüssel „${key}“ steht doppelt in ${block} (der erste wird überschrieben)`);
      seen.add(key);
    });
  }
  for (const [f, m] of Object.entries(g.chapterMods)) {
    for (const cat of ['dialogs', 'hotspots', 'notes', 'stations']) {
      const own = m[cat] || {};
      const keys = Object.keys(own);
      if (keys.length && keys.every((k) => !(k in g[cat]))) { R.err('js/data/story.js', `${f}: ${cat} sind nicht eingebunden (…${cat} fehlt in story.js)`); continue; }
      keys.forEach((k) => { if (k in g[cat] && g[cat][k] !== own[k]) R.err(f, `${cat}.${k} wird in story.js von einem gleichnamigen Eintrag überschrieben`); });
    }
  }
  const dupIds = (arr, what, file) => {
    const s = new Set();
    arr.forEach((x) => { if (s.has(x.id)) R.err(file, `${what} ${x.id} doppelt`); s.add(x.id); });
  };
  dupIds(g.locations, 'Ort', 'js/data/locations.js');
  dupIds(g.gifts, 'Geschenk', 'js/data/gifts.js');
}
