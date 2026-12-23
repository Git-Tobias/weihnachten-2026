#!/usr/bin/env node
// Frostwinkel-Prüfung ohne Browser und ohne Abhängigkeiten:  node tools/check.mjs  [-q = nur Fehler]
// Browser-Test (Konsole, Selbsttest, Minispiele):           node tools/smoke.mjs
// Exit-Code 1 bei Fehlern. Erklärung der Prüfungen: docs/ERWEITERN.md → „Prüf-Tool“.
import { createReport } from './lib/report.mjs';
import { loadGame } from './lib/load.mjs';
import { checkRefs } from './lib/refs.mjs';
import { checkGraph } from './lib/graph.mjs';
import { checkSyntax, checkImports, checkAssets } from './lib/modules.mjs';
import { checkPuzzles, checkWuerfel, checkWechselgeld, checkFilmriss, checkBrettspiel } from './lib/puzzles.mjs';
import { checkCssTransforms } from './lib/css.mjs';
import { checkPost } from './lib/post.mjs';
import { checkAmbient } from './lib/ambient.mjs';

const report = createReport();
const run = async (name, fn) => { const R = report.section(name); try { await fn(R); } catch (e) { R.err(null, `Prüfung abgestürzt: ${e.stack?.split('\n').slice(0, 2).join(' ') || e}`); } };

await run('Syntax', checkSyntax);
let g = null;
try { g = await loadGame(); } catch (e) { report.section('Daten laden').err(null, e.stack?.split('\n').slice(0, 3).join(' ') || String(e)); }
if (g) {
  await run('Imports & Minispiel-Schnittstelle', (R) => checkImports(g, R));
  await run('Dateien & SVG-Verweise', (R) => checkAssets(g, R));
  await run('CSS-Animation vs. SVG-Position', (R) => { checkCssTransforms(R); });
  await run('Selbsttest (js/selfcheck.js)', async (R) => {
    const { selfcheck } = await import('../js/selfcheck.js');
    selfcheck(g.env).forEach((p) => (p.level === 'Fehler' ? R.err : R.warn)(null, p.m));
  });
  await run('Verweise, Flags, tote & doppelte Einträge', (R) => checkRefs(g, R));
  await run('Ortsgeräusche', (R) => checkAmbient(g, R));
  await run('Vorab-Seite (post.html)', checkPost);
  await run('Rätsel-Logik', (R) => { checkPuzzles(g, R); checkWuerfel(g, R); checkWechselgeld(g, R); checkFilmriss(g, R); checkBrettspiel(g, R); });
  await run('Story-Durchlauf (Graph)', (R) => checkGraph(g, R));
}
const errors = report.print({ quiet: process.argv.includes('-q') });
process.exit(errors ? 1 : 0);
