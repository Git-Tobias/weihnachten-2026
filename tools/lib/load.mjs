// Lädt alle Spieldaten in Node und baut das, was der Selbsttest sonst aus dem DOM liest.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, relative } from 'node:path';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const rel = (p) => relative(ROOT, p).replaceAll('\\', '/');
export const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);

/** Alle Dateien unter dir (relativ zu ROOT), rekursiv, gefiltert nach Endung. */
export function files(dir, ext = '.js') {
  const out = [];
  const walk = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) walk(p); else if (p.endsWith(ext)) out.push(p);
  });
  walk(dir);
  return out.sort();
}

const ids = (txt) => [...txt.matchAll(/\bid="([^"$]+)"/g)].map((m) => m[1]);

export async function loadGame() {
  const story = await imp('js/data/story.js');
  const stateMod = await imp('js/state.js');
  const [{ puzzles }, { gifts, people }, { playlist }, { minigames }, { locationArt }, { WORLD_W }, { nebenfiguren }, { symbolNames }] = await Promise.all(
    ['js/data/puzzles.js', 'js/data/gifts.js', 'js/data/music.js', 'js/minigames/index.js', 'js/art/index.js', 'js/art/backdrop.js', 'js/data/nebenfiguren.js', 'js/art/symbols.js'].map(imp));

  // Kapitel-Dateien: woher kommt welcher Eintrag? (für Dateiangaben in der Ausgabe)
  const chapterFiles = files('js/data').filter((f) => /\/kapitel\d+\.js$/.test(f));
  const chapterMods = {};
  for (const f of chapterFiles) chapterMods[f] = await imp(f);
  const origin = { dialogs: {}, hotspots: {}, stations: {}, notes: {} };
  Object.keys(nebenfiguren).forEach((id) => {
    origin.hotspots[id] = 'js/data/nebenfiguren.js';
    nebenfiguren[id].sprueche.forEach((_, i) => { origin.dialogs[`${id}_${i}`] = 'js/data/nebenfiguren.js'; });
  });
  for (const [f, m] of Object.entries(chapterMods)) for (const cat of Object.keys(origin)) Object.keys(m[cat] || {}).forEach((k) => { origin[cat][k] = f; });
  const fileOf = (cat, id) => origin[cat][id] || 'js/data/story.js';

  // Welt: Hotspots je Ort (wie world.build), SVG-IDs aus sprites.svg + index.html
  const locW = WORLD_W / story.locations.length;
  const placedAt = {}; // hotspot → [ort, …]
  story.locations.forEach((l, i) => {
    const fn = locationArt[l.art || l.id];
    if (!fn) return;
    for (const m of fn(i * locW).matchAll(/data-hs="([^"]+)"/g)) (placedAt[m[1]] ||= []).push(l.id);
  });
  const svgIds = new Set([...ids(read('assets/svg/sprites.svg')), ...ids(read('index.html'))]);

  return {
    ...story, puzzles, gifts, people, playlist, minigames, locationArt, nebenfiguren, symbolNames,
    chapterMods, fileOf, placedAt, svgIds, stateMod, defaultUnlocked: stateMod.defaultState().unlocked,
    env: { hasSymbol: (id) => svgIds.has(id), placed: Object.entries(placedAt).flatMap(([id, l]) => l.map(() => id)) },
  };
}
