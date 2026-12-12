#!/usr/bin/env node
// Browser-Test mit Playwright:  node tools/smoke.mjs  [--shots = Screenshots nach tools/out/]
// Lädt das Spiel mit ?admin in 1920×1080 und 1440×900, prüft Konsole + Netzwerk, führt den Selbsttest im
// Browser aus (mit echtem DOM), startet jedes Minispiel/Rätsel einmal, bricht es mit „Später“ ab und
// spielt den Anfang der Story (Intro überspringen → erster Dialog). Exit-Code 1 bei Fehlern.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname } from 'node:path';
import { createReport } from './lib/report.mjs';
import { ROOT } from './lib/load.mjs';

const SHOTS = process.argv.includes('--shots');
const VIEWPORTS = [[1920, 1080], [1440, 900]];

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  const dirs = [ROOT, ...(process.env.NODE_PATH || '').split(':'), '/opt/node-tools'].filter(Boolean);
  for (const d of dirs) { try { return req(req.resolve('playwright', { paths: [d] })); } catch { /* weiter */ } }
  console.log('Playwright fehlt. Einmalig: npm i --no-save playwright && npx playwright install chromium');
  process.exit(2);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.json': 'application/json', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const report = createReport();
if (SHOTS) await mkdir(join(ROOT, 'tools/out'), { recursive: true });

/** Im Browser: liefert null, wenn das erste Element zu sel in seiner Mitte wirklich obenauf liegt, sonst eine Beschreibung des Verdeckers */
function coveredBy(sel) {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return null;
  const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  if (!top || el === top || el.contains(top)) return null;
  return (top.closest('[id]')?.id ? '#' + top.closest('[id]').id + ' ' : '') + '<' + top.tagName.toLowerCase() + (top.className?.baseVal ?? top.className ? ' class="' + (top.className.baseVal ?? top.className) + '"' : '') + '>';
}

for (const [w, h] of VIEWPORTS) {
  const R = report.section(`Browser ${w}×${h}`);
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('console', (m) => { if (m.type() === 'error') R.err(null, `Konsole: ${m.text()}`); });
  page.on('pageerror', (e) => R.err(null, `Skriptfehler: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) R.err(null, `HTTP ${r.status()}: ${r.url().replace(base, '')}`); });
  page.on('requestfailed', (r) => R.err(null, `Laden fehlgeschlagen: ${r.url().replace(base, '')}`));
  const shot = (name) => SHOTS && page.screenshot({ path: join(ROOT, `tools/out/${w}x${h}-${name}.png`) });
  try {
    await page.goto(`${base}?admin`);
    await page.waitForSelector('body.ready', { timeout: 15000 });
    await shot('titel');

    // Selbsttest mit echtem DOM (Sprites, Hotspots in der Welt)
    const problems = await page.evaluate(async () => (await import('./js/selfcheck.js')).selfcheck());
    problems.filter((p) => p.level === 'Fehler').forEach((p) => R.err('js/selfcheck.js', p.m));

    // Klickflächen: Eine riesige Fläche verdeckt Nachbarn (z. B. Baum über Schlitten, weil ein Teil an den Nullpunkt gesprungen ist)
    const huge = await page.evaluate(() => [...document.querySelectorAll('#layer-world [data-hs]')].map((g) => {
      const r = g.firstElementChild; return { id: g.dataset.hs, w: +r.getAttribute('width'), h: +r.getAttribute('height'), x: +r.getAttribute('x') };
    }).filter((r) => r.w > 560 || r.h > 800));
    huge.forEach((r) => R.err(null, `Hotspot ${r.id}: Klickfläche ${Math.round(r.w)}×${Math.round(r.h)} ab x=${Math.round(r.x)} – verdeckt Nachbarn (Teil an falscher Position?)`));

    // Story-Anfang: Spiel starten, Intro überspringen, erster Dialog erscheint
    await page.click('[data-a="new"]');
    await page.click('.intro-skip', { timeout: 5000 });
    await page.waitForSelector('#dialog.in', { timeout: 8000 });
    await page.waitForTimeout(600);
    await shot('dialog');

    // Leistung: Orte außerhalb des Bildes pausieren ihre Animationen (.loc.idle aus world.js)
    const idle = await page.evaluate(() => [document.querySelectorAll('.loc').length, document.querySelectorAll('.loc.idle').length]);
    if (idle[1] < idle[0] / 2) R.err('js/world.js', `Nur ${idle[1]} von ${idle[0]} Orten außerhalb des Bildes pausiert`);

    // Neu laden, Titelbild ausblenden, dann jedes Minispiel/Rätsel aus den Stationen + Rätsel-Vorlagen einmal starten und abbrechen
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('body.ready', { timeout: 15000 });
    // Spielleitung startet eine Station direkt vom Titelbild aus: Das Minispiel muss obenauf liegen (Fehler b1: Titelbild deckte es zu)
    await page.click('#admin-btn');
    await page.click('#admin [data-act="station"]');
    if (await page.waitForSelector('.mg-host > *', { timeout: 5000 }).catch(() => null)) {
      await page.waitForTimeout(700);
      const cover = await page.evaluate(coveredBy, '.mg-cancel');
      if (cover) R.err('js/admin.js', `Station aus der Spielleitung vom Titelbild aus: „Später“ ist verdeckt von ${cover}`);
      await page.evaluate(() => document.querySelector('.minigame')?.remove());
    } else R.err('js/admin.js', 'Station aus der Spielleitung startet nicht');
    await page.evaluate(() => document.getElementById('title')?.remove());
    const games = await page.evaluate(async () => {
      const { stations } = await import('./js/data/story.js');
      const { puzzles } = await import('./js/data/puzzles.js');
      const list = Object.entries(stations).filter(([, s]) => s.game !== 'test')
        .map(([id, s]) => ({ id: `Station ${id}`, game: s.puzzle ? puzzles[s.puzzle].game || 'quiz' : s.game, puzzle: s.puzzle, opts: s.opts, station: id }));
      Object.keys(puzzles).filter((p) => !list.some((x) => x.puzzle === p)).forEach((p) => list.push({ id: `Rätsel ${p}`, game: puzzles[p].game || 'quiz', puzzle: p }));
      return list;
    });
    for (const gm of games) {
      await page.evaluate(async (gm) => {
        const { puzzles } = await import('./js/data/puzzles.js');
        const opts = gm.puzzle ? puzzles[gm.puzzle] : { ...gm.opts, station: gm.station };
        window.__mg = 'läuft';
        import('./js/engine.js').then((m) => m.runGame(gm.game, opts)).then((ok) => { window.__mg = ok; });
      }, gm);
      const card = await page.waitForSelector('.mg-host > *', { timeout: 5000 }).catch(() => null);
      if (!card) { R.err(null, `${gm.id} (${gm.game}): startet nicht`); continue; }
      await page.waitForTimeout(400);
      await shot(gm.id.replace(/\W+/g, '_'));
      // Leistung: Hinter dem Minispiel ruht die Welt (sonst rechnet der Weichzeichner jedes Frame neu)
      if (!(await page.evaluate(() => document.body.classList.contains('veiled')))) R.err('js/ui.js', `${gm.id}: Welt läuft hinter dem Minispiel weiter (body.veiled fehlt)`);
      // Klickbar? Etwas anderes (Titelbild, Intro, Dialog) darf nicht über dem Minispiel liegen
      for (const sel of ['.mg-cancel', '.mg-card button:not(:disabled):not(.mg-cancel)']) {
        const cover = await page.evaluate(coveredBy, sel);
        if (cover) R.err(null, `${gm.id} (${gm.game}): ${sel} ist verdeckt von ${cover}`);
      }
      const cancel = await page.$('.mg-cancel');
      if (!cancel) { R.err(null, `${gm.id} (${gm.game}): kein „Später“-Knopf`); await page.evaluate(() => document.querySelector('.minigame')?.remove()); continue; }
      await cancel.click();
      const res = await page.waitForFunction(() => window.__mg !== 'läuft', null, { timeout: 3000 })
        .then(() => page.evaluate(() => window.__mg)).catch(() => 'nichts (hängt)');
      if (res !== false) R.err(null, `${gm.id} (${gm.game}): „Später“ liefert ${JSON.stringify(res)} statt false`);
    }

    R.info(`${games.length} Minispiele/Rätsel gestartet`);

    // Etiketten-Seite
    await page.goto(`${base}print.html`);
    await page.waitForSelector('.label', { timeout: 5000 });
    const labels = await page.$$eval('.label', (x) => x.length);
    if (labels !== 9) R.err('print.html', `${labels} statt 9 Etiketten`);
    await shot('etiketten');
  } catch (e) {
    R.err(null, `Ablauf abgebrochen: ${e.message.split('\n')[0]}`);
    await shot('abbruch');
  }
  await page.close();
}

await browser.close();
server.close();
process.exit(report.print() ? 1 : 0);
