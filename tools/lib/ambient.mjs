// Ortsgeräusche: Jeder Eintrag in js/data/ambient.js gehört zu einem Ort, nutzt nur Geräusche aus `sounds`,
// und jede Datei liegt in assets/audio/orte/ und ist in docs/QUELLEN.md mit Quelle und Lizenz aufgeführt.
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, read, files } from './load.mjs';

export async function checkAmbient(g, R) {
  const { ambient, sounds, base, musicLevel } = await import('../../js/data/ambient.js');
  const F = 'js/data/ambient.js', DIR = 'assets/audio/orte';
  const quellen = existsSync(join(ROOT, 'docs/QUELLEN.md')) ? read('docs/QUELLEN.md') : '';
  if (!quellen) R.err('docs/QUELLEN.md', 'fehlt (Quellen und Lizenzen der Aufnahmen)');
  const used = new Set();
  for (const [name, def] of Object.entries(sounds)) {
    if (!def.files?.length) R.err(F, `sounds.${name}: files fehlt`);
    for (const f of def.files || []) {
      used.add(f);
      const p = join(ROOT, DIR, f);
      if (!existsSync(p)) { R.err(F, `sounds.${name}: Datei ${DIR}/${f} fehlt`); continue; }
      const kb = statSync(p).size / 1024;
      if (kb > 250) R.warn(F, `${DIR}/${f} ist ${Math.round(kb)} KB groß (Ziel: kleine Schleifen unter 250 KB)`);
      const stem = f.replace(/(-\d+)?\.\w+$/, '');
      if (quellen && !quellen.includes(stem)) R.err('docs/QUELLEN.md', `keine Quelle/Lizenz für ${f}`);
    }
  }
  files(DIR, '.mp3').map((p) => p.slice(DIR.length + 1)).filter((f) => !used.has(f)).forEach((f) => R.warn(F, `${DIR}/${f} wird nirgends benutzt`));
  const loopOk = (x, where) => {
    if (!sounds[x.sound]) R.err(F, `${where}: Geräusch „${x.sound}“ unbekannt. Vorhanden: ${Object.keys(sounds).join(', ')}`);
    else if (!sounds[x.sound].loop) R.err(F, `${where}: „${x.sound}“ ist keine Schleife (loop: true) und taugt nicht als Dauerschicht`);
  };
  loopOk(base, 'base');
  const locIds = g.locations.map((l) => l.id);
  for (const [id, def] of Object.entries(ambient)) {
    if (!locIds.includes(id)) R.err(F, `Ort „${id}“ gibt es nicht in locations.js`);
    (def.layers || []).forEach((x, i) => loopOk(x, `${id}.layers[${i}]`));
    (def.events || []).forEach((x, i) => {
      if (!sounds[x.sound]) R.err(F, `${id}.events[${i}]: Geräusch „${x.sound}“ unbekannt`);
      if (!(Array.isArray(x.every) && x.every[0] >= 5 && x.every[1] >= x.every[0])) R.err(F, `${id}.events[${i}] braucht every: [min, max] in Sekunden, min mindestens 5 (Akzente sollen selten sein)`);
    });
  }
  if (!(musicLevel?.world > 0 && musicLevel?.finale > 0)) R.err(F, 'musicLevel { world, finale } fehlt');
}
