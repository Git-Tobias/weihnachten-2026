// Ortsgeräusche: Jeder Eintrag in js/data/ambient.js gehört zu einem Ort und nutzt nur Typen, die js/ambient.js kennt.
import { read } from './load.mjs';

const keysOf = (src, name) => {
  const i = src.indexOf(`const ${name} = {`);
  if (i < 0) return [];
  const body = src.slice(i, src.indexOf('\n};', i));
  return [...body.matchAll(/^ {2}(\w+)(?=\(|:)/gm)].map((m) => m[1]);
};

export async function checkAmbient(g, R) {
  const { ambient, musicLevel } = await import('../../js/data/ambient.js');
  const src = read('js/ambient.js');
  const types = { layers: keysOf(src, 'LAYERS'), events: keysOf(src, 'EVENTS') };
  const F = 'js/data/ambient.js';
  const locIds = g.locations.map((l) => l.id);
  for (const [id, def] of Object.entries(ambient)) {
    if (!locIds.includes(id)) R.err(F, `Ort „${id}“ gibt es nicht in locations.js`);
    for (const kind of ['layers', 'events']) (def[kind] || []).forEach((x, i) => {
      if (!types[kind].includes(x.type)) R.err(F, `${id}: ${kind}[${i}] Typ „${x.type}“ unbekannt. Erlaubt: ${types[kind].join(', ')}`);
      if (kind === 'events' && !(Array.isArray(x.every) && x.every[0] > 0 && x.every[1] >= x.every[0])) R.err(F, `${id}: events[${i}] braucht every: [min, max] in Sekunden`);
    });
  }
  locIds.filter((id) => !ambient[id]).forEach((id) => R.warn(F, `Ort „${id}“ hat keine Geräusche`));
  if (!(musicLevel?.world > 0 && musicLevel?.finale > 0)) R.err(F, 'musicLevel { world, finale } fehlt');
}
