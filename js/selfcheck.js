// Selbsttest: prüft, ob Story-Daten, Verzeichnisse und Grafik zusammenpassen.
// Läuft mit ?admin beim Start (Konsole), auf Knopfdruck in der Spielleitung und ohne Browser in
// `node tools/check.mjs` (dort liefert `env` die Grafik-Infos statt des DOM).
import { hotspots, dialogs, notes, stations, chapters } from './data/story.js';
import { characters } from './data/characters.js';
import { locations } from './data/locations.js';
import { puzzles } from './data/puzzles.js';
import { playlist } from './data/music.js';
import { gifts, people } from './data/gifts.js';
import { symbolNames } from './art/symbols.js';
import { locationArt } from './art/index.js';
import { minigames } from './minigames/index.js';
import { parse } from './music.js';

/** env.hasSymbol(id): gibt es das SVG-Symbol? env.placed: Liste der Hotspot-IDs in der Welt (data-hs). */
const domEnv = () => ({
  hasSymbol: (id) => !!document.getElementById(id),
  placed: [...document.querySelectorAll('[data-hs]')].map((g) => g.dataset.hs),
});

export function selfcheck(env = domEnv()) {
  const out = [];
  const err = (m) => out.push({ level: 'Fehler', m });
  const warn = (m) => out.push({ level: 'Hinweis', m });
  const { hasSymbol } = env;
  const placed = new Set(env.placed);

  const checkAction = (a, where) => {
    const [t, arg] = a.split(':');
    if (t === 'note' && !notes[arg]) err(`${where}: Notiz „${arg}“ fehlt in notes`);
    if ((t === 'unlock' || t === 'lock') && !locations.some((l) => l.id === arg)) err(`${where}: Ort „${arg}“ unbekannt`);
    if (t === 'station' && !stations[arg]) err(`${where}: Station „${arg}“ fehlt`);
    if ((t === 'gift' || t === 'ungift') && !gifts.some((g) => g.id === arg)) err(`${where}: Geschenk „${arg}“ unbekannt`);
    if (t === 'chapter' && !chapters.some((c) => c.id === +arg)) err(`${where}: Kapitel ${arg} unbekannt`);
    if (!['flag', 'unflag', 'note', 'unlock', 'lock', 'station', 'gift', 'ungift', 'chapter'].includes(t)) err(`${where}: unbekannte Aktion „${a}“`);
  };

  Object.entries(dialogs).forEach(([id, lines]) => {
    const labels = new Set(lines.filter((l) => l.label).map((l) => l.label));
    lines.forEach((l, i) => {
      const where = `Dialog ${id}, Zeile ${i + 1}`;
      if (l.text && !characters[l.who]) err(`${where}: Figur „${l.who}“ fehlt in characters.js`);
      if (l.goto && !labels.has(l.goto)) err(`${where}: Sprungziel „${l.goto}“ fehlt`);
      (l.do || []).forEach((a) => checkAction(a, where));
      (l.choices || []).forEach((c) => {
        if (c.goto && !labels.has(c.goto)) err(`${where}: Antwort springt zu fehlendem „${c.goto}“`);
        (c.do || []).forEach((a) => checkAction(a, where));
      });
    });
  });

  Object.entries(hotspots).forEach(([id, h]) => {
    [...(h.talk || []).map((t) => t.dialog), ...(h.cycle || [])].forEach((d) => { if (!dialogs[d]) err(`Hotspot ${id}: Dialog „${d}“ fehlt`); });
    if (!placed.has(id)) warn(`Hotspot ${id} ist in der Welt nicht platziert (js/art/)`);
  });
  placed.forEach((id) => { if (!hotspots[id]) err(`Welt-Objekt ${id} hat keinen Eintrag in hotspots`); });

  locations.forEach((l) => { if (!locationArt[l.art || l.id]) err(`Ort ${l.id}: keine Zeichenfunktion in js/art/`); });
  Object.entries(characters).forEach(([id, c]) => {
    if (c.portrait && !hasSymbol(c.portrait)) err(`Figur ${id}: Porträt #${c.portrait} fehlt in sprites.svg`);
    if (c.sprite && !hasSymbol(c.sprite)) err(`Figur ${id}: Sprite #${c.sprite} fehlt in sprites.svg`);
  });

  Object.entries(stations).forEach(([id, s]) => {
    if (s.gift && !gifts.some((g) => g.id === s.gift)) err(`Station ${id}: Geschenk „${s.gift}“ unbekannt`);
    if (s.puzzle && !puzzles[s.puzzle]) err(`Station ${id}: Rätsel „${s.puzzle}“ fehlt in puzzles.js`);
    if (!s.puzzle && !minigames[s.game]) err(`Station ${id}: Minispiel „${s.game}“ fehlt in minigames/index.js`);
    if (s.game === 'test') warn(`Station ${id}: noch Platzhalter (test)`);
    [s.before, s.after].forEach((d) => { if (d && !dialogs[d]) err(`Station ${id}: Dialog „${d}“ fehlt`); });
    (s.done || []).forEach((a) => checkAction(a, `Station ${id}`));
  });

  Object.entries(puzzles).forEach(([id, p]) => {
    if ((p.hints || []).length !== 3) warn(`Rätsel ${id}: sollte genau 3 Tipps haben`);
    if (!p.solution) err(`Rätsel ${id}: Lösungstext fehlt`);
    if (p.type === 'answer' && !(p.answers || []).length) err(`Rätsel ${id}: keine erlaubten Antworten`);
    if (p.type === 'choice' && !(p.options || [])[p.correct]) err(`Rätsel ${id}: correct zeigt auf keine Option`);
    if (p.who && !characters[p.who]) err(`Rätsel ${id}: Figur „${p.who}“ unbekannt`);
    if (p.game && !minigames[p.game]) err(`Rätsel ${id}: Modul „${p.game}“ fehlt in minigames/index.js`);
    if (p.game === 'zahlenschloss') {
      (p.clues || []).forEach((c) => { if (c.note && !notes[c.note]) err(`Rätsel ${id}: Zettel-Notiz „${c.note}“ fehlt`); });
      if (!/^\d+$/.test(p.code || '')) err(`Rätsel ${id}: code muss aus Ziffern bestehen`);
    }
  });

  if (gifts.length !== 9) warn(`Es sind ${gifts.length} statt 9 Geschenke eingetragen`);
  const syms = new Set();
  gifts.forEach((g) => {
    if (!people[g.person]) err(`Geschenk ${g.id}: Person „${g.person}“ unbekannt`);
    if (!symbolNames[g.symbol]) err(`Geschenk ${g.id}: Symbol „${g.symbol}“ gibt es nicht`);
    if (syms.has(g.symbol)) warn(`Symbol „${g.symbol}“ wird doppelt verwendet`);
    syms.add(g.symbol);
  });

  playlist.forEach((s) => {
    if (s.file) return;
    try {
      const p = parse(s);
      if (p.notes.some((n) => Number.isNaN(n.m) || n.m == null || Number.isNaN(n.d))) err(`Lied „${s.title}“: ungültige Note`);
    } catch { err(`Lied „${s.title}“: Noten nicht lesbar`); }
  });

  return out;
}
