#!/usr/bin/env node
// Stabilitätstest (Playwright, ca. 40 s):  node tools/stabil.mjs  [--shots]
// Spielt durch, was am Heiligabend schiefgehen kann: Neuladen beim Auspacken und mitten im Gespräch, „Neu beginnen“
// im Gespräch, Leertaste bei offenem Notizbuch, zweiter Tab, kaputter Spielstand, Spieldatei kommt nicht an,
// kleine Fensterhöhen (Laptop mit Skalierung), offline nach dem Laden. Exit-Code 1 bei Fehlern.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname } from 'node:path';
import { createReport } from './lib/report.mjs';
import { ROOT } from './lib/load.mjs';

const SHOTS = process.argv.includes('--shots');
const OUT = join(ROOT, 'tools/out/stabil');
if (SHOTS) await mkdir(OUT, { recursive: true });
const req = createRequire(import.meta.url);
let chromium;
for (const d of [ROOT, ...(process.env.NODE_PATH || '').split(':'), '/opt/node-tools'].filter(Boolean)) { try { ({ chromium } = req(req.resolve('playwright', { paths: [d] }))); break; } catch { /* weiter */ } }
if (!chromium) { console.log('Playwright fehlt. Einmalig: npm i --no-save playwright && npx playwright install chromium'); process.exit(2); }
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  try { r.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }).end(await readFile(join(ROOT, p))); } catch { r.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch();
const report = createReport();
const SAVE = 'frostwinkel.save.v1';

/** Neuer Browser-Kontext mit Freigabe und optionalem Spielstand; fn(page, R, ctx) */
async function scene(name, save, fn, { size = [1440, 900], quiet = false } = {}) {
  const R = report.section(name);
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] } });
  await ctx.addInitScript(([key, s]) => {
    localStorage.setItem('frostwinkel.sperre.frei', '1');
    if (s && !sessionStorage.getItem('gesetzt')) { localStorage.setItem(key, s); sessionStorage.setItem('gesetzt', '1'); }
  }, [SAVE, typeof save === 'string' ? save : save && JSON.stringify(save)]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => R.err(null, `Skriptfehler: ${e.message}`));
  if (!quiet) page.on('console', (m) => { if (m.type() === 'error') R.err(null, `Konsole: ${m.text()}`); });
  try { await fn(page, R, ctx); } catch (e) { R.err(null, `Ablauf abgebrochen: ${e.message.split('\n')[0]}`); }
  await ctx.close();
}
const open = async (page, q = '') => { await page.goto(base + q); await page.waitForSelector('body.ready'); };
const weiter = async (page) => { await page.click('#title [data-a="continue"]'); await page.waitForSelector('#title', { state: 'detached' }); };
const interact = (page, id) => page.evaluate((i) => { import('./js/engine.js').then((m) => m.interact(i)); }, id);
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), SAVE);
const live = (page) => page.evaluate(() => window.frostwinkel.state);
const START = { v: 1, started: true, chapter: 1, flags: { introDone: true, metFunke: true, metBM: true, serverTuer: true }, notes: ['absturz'], gifts: {}, unlocked: ['absturz', 'markt', 'rathaus'], scroll: 2700 };
/** Dialog mit Enter zu Ende klicken, bei Auswahl die letzte Antwort */
async function finishDialog(page) {
  for (let k = 0; k < 80; k++) {
    if (await page.evaluate(() => document.getElementById('dialog').classList.contains('hidden'))) return;
    const last = await page.$('.dlg-choice:last-child');
    if (last) await last.click(); else await page.keyboard.press('Enter');
    await page.waitForTimeout(40);
  }
}

const jobs = [
  () => scene('Neuladen, während das Geschenk ausgepackt wird', START, async (page, R) => {
    await open(page); await weiter(page);
    await page.evaluate(() => { import('./js/engine.js').then((m) => m.completeStation('m1')); });
    await page.waitForSelector('.reward.in button');
    await page.waitForTimeout(150);
    await page.reload(); await page.waitForSelector('body.ready'); await weiter(page);
    if (!(await page.waitForSelector('.reward.in button', { timeout: 3000 }).catch(() => null))) return R.err('js/engine.js', 'Belohnungskarte kommt nach dem Neuladen nicht wieder, Werkstatt bleibt zu');
    if (!/Markus’ Farbe/.test(await page.textContent('.rc-hint'))) R.err('js/reward.js', 'Genitiv: „Markus’ Farbe“ erwartet');
    await page.waitForTimeout(700); await page.click('.reward button');
    await page.waitForSelector('#dialog.in');
    await page.reload(); await page.waitForSelector('body.ready'); await weiter(page); // jetzt mitten im Dialog danach
    await page.waitForSelector('.reward.in button'); await page.waitForTimeout(700); await page.click('.reward button');
    await page.waitForSelector('#dialog.in'); await finishDialog(page); await page.waitForTimeout(150);
    const s = await saved(page);
    if (!s.unlocked.includes('werkstatt') || s.pending) R.err('js/engine.js', `Nach der Belohnung: Orte ${s.unlocked}, offen ${s.pending}`);
  }),
  () => scene('Neuladen mitten im Gespräch', { ...START, chapter: 2, flags: { ...START.flags, funkeRuft: true }, gifts: { m1: true, m2: true, m3: true } }, async (page, R) => {
    await open(page); await weiter(page);
    await interact(page, 'funke'); await page.waitForSelector('#dialog.in');
    // bis zur Hauptantwort, die „!“ löscht und den Glockenturm öffnet, dann Neuladen vor dem Ende
    for (let k = 0; k < 40 && (await live(page)).flags.funkeRuft; k++) {
      const c = await page.$$('.dlg-choice'); if (c.length) await c[1].click(); else await page.keyboard.press('Enter');
      await page.waitForTimeout(40);
    }
    if ((await live(page)).flags.funkeRuft) return R.err(null, 'Testweg passt nicht mehr (funkeRuft)');
    await page.reload(); await page.waitForSelector('body.ready');
    const s = await live(page);
    if (!s.flags.funkeRuft && !s.unlocked.includes('kirche')) R.err('js/state.js', 'Halber Dialog gespeichert: „!“ weg, Ort noch zu');
    if (!s.flags.funkeRuft) R.err('js/state.js', 'Dialog wurde vor seinem Ende gespeichert');
  }),
  () => scene('Menü und Notizbuch im Gespräch', START, async (page, R) => {
    await open(page); await weiter(page);
    await interact(page, 'pixel'); await page.waitForSelector('#dialog.in');
    await page.click('#btn-notebook'); await page.waitForTimeout(100);
    if (SHOTS) await page.screenshot({ path: `${OUT}/notizbuch-im-dialog.png` });
    for (let i = 0; i < 6; i++) { await page.keyboard.press(' '); await page.waitForTimeout(40); }
    if (await page.evaluate(() => document.getElementById('dialog').classList.contains('hidden'))) R.err('js/dialog.js', 'Leertaste blättert den Dialog hinter dem Notizbuch weiter');
    await page.keyboard.press('n'); await page.waitForTimeout(100);
    if (await page.evaluate(() => !document.getElementById('notebook').classList.contains('hidden'))) R.err('js/hud.js', 'Taste N schließt das Notizbuch im Gespräch nicht');
    await page.click('#btn-menu'); await weiter(page);
    if (await page.evaluate(() => document.getElementById('dialog').classList.contains('hidden'))) R.err('js/main.js', '„Weiterspielen“ beendet das laufende Gespräch');
    await page.click('#btn-menu'); await page.click('#title [data-a="new"]'); await page.click('.ask [data-a="1"]');
    await page.click('.intro-skip'); await page.waitForSelector('#dialog.in', { timeout: 5000 });
    await page.waitForTimeout(2600);
    const txt = await page.textContent('.dlg-text');
    if (!'Hohoho … ho … autsch. Wer hat denn da einen Kirchturm mitten in meine Flugroute gestellt?'.startsWith(txt)) R.err('js/dialog.js', `„Neu beginnen“ im Gespräch: Text durcheinander: „${txt}“`);
    await finishDialog(page);
    const s = await live(page);
    if (s.chapter !== 0 || !s.flags.introDone) R.err('js/main.js', `Nach „Neu beginnen“: Kapitel ${s.chapter}, introDone ${s.flags.introDone}`);
    if (await page.evaluate(() => document.body.classList.contains('modal-open'))) R.err('js/ui.js', 'Nach dem Intro bleibt die Welt gesperrt');
  }),
  () => scene('Zweiter Tab und kaputter Spielstand', START, async (page, R, ctx) => {
    await open(page); await weiter(page);
    const admin = await ctx.newPage(); await open(admin, '?admin');
    await admin.evaluate(() => window.frostwinkel.apply('unlock:kino')); await admin.waitForTimeout(150);
    if (!(await live(page)).unlocked.includes('kino')) R.err('js/state.js', 'Freischaltung aus dem Admin-Tab kommt im Spiel-Tab nicht an');
    await admin.close();
    for (const bad of ['{kaputt', '{"started":true,"flags":null,"unlocked":"x","notes":null,"chapter":"zwei"}']) {
      await page.evaluate(([k, b]) => { sessionStorage.setItem('gesetzt', '1'); window.addEventListener('pagehide', () => localStorage.setItem(k, b)); localStorage.setItem('frostwinkel.settings', '{oje'); }, [SAVE, bad]);
      await page.reload();
      if (!(await page.waitForSelector('body.ready #title', { timeout: 5000, state: 'attached' }).catch(() => null))) R.err('js/state.js', `Spiel startet nicht mit beschädigtem Spielstand: ${bad}`);
    }
  }),
  () => scene('Spieldatei kommt nicht an', null, async (page, R) => {
    await page.route('**/js/world.js', (r) => r.abort());
    await page.goto(base);
    if (!(await page.waitForSelector('#loading button', { timeout: 5000 }).catch(() => null))) return R.err('index.html', 'Ladefehler: kein Hinweis und kein „Noch mal laden“');
    await page.unroute('**/js/world.js'); await page.click('#loading button');
    if (!(await page.waitForSelector('#title', { timeout: 6000 }).catch(() => null))) R.err('index.html', '„Noch mal laden“ hilft nicht');
  }, { quiet: true }),
  () => scene('Offline nach dem Laden', START, async (page, R, ctx) => {
    await open(page); await weiter(page); await page.waitForTimeout(2500);
    await ctx.setOffline(true);
    const bad = await page.evaluate(async () => { const { minigames, load } = await import('./js/minigames/index.js'); const r = await Promise.allSettled(Object.keys(minigames).map(load)); return Object.keys(minigames).filter((_, i) => r[i].status === 'rejected'); });
    if (bad.length) R.err('js/minigames/index.js', `Ohne Internet nicht spielbar: ${bad.join(', ')}`);
  }),
  // Laptop mit Windows-Skalierung oder vielen Browser-Leisten: Nichts Wichtiges darf außerhalb liegen
  ...[[1280, 640], [1536, 730], [2560, 1440]].map((size) => () => scene(`Minispiele in ${size.join('×')}`, START, async (page, R) => {
    await open(page); await weiter(page);
    const over = await page.evaluate(() => [...document.querySelectorAll('#hud, #hud > *, #placebar')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }).map((e) => e.id || e.className));
    if (over.length) R.err('css/ui.css', `Kopf-/Ortsleiste ragt aus dem Bild: ${over}`);
    if (SHOTS) await page.screenshot({ path: `${OUT}/${size.join('x')}-welt.png` });
    const ids = await page.evaluate(async () => Object.keys((await import('./js/data/story.js')).stations));
    for (const id of ids) {
      await page.evaluate((i) => { import('./js/engine.js').then((m) => m.runStation(i)); }, id);
      await page.waitForSelector('.mg-card'); await page.waitForTimeout(120);
      const m = await page.evaluate(() => {
        document.getAnimations().forEach((a) => { try { a.finish(); } catch { /* endlos */ } });
        const c = document.querySelector('.mg-card'), r = c.getBoundingClientRect();
        return { scroll: c.scrollHeight - c.clientHeight, side: c.scrollWidth - c.clientWidth, out: r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1 };
      });
      if (SHOTS) await page.screenshot({ path: `${OUT}/${size.join('x')}-${id}.png` });
      if (m.out) R.err('css/minigames.css', `${id}: Karte ragt aus dem Bild`);
      if (m.side > 2) R.err('css/minigames.css', `${id}: Inhalt ${m.side} px zu breit`);
      if (m.scroll > 2) R[size[1] < 700 ? 'info' : 'err'](...(size[1] < 700 ? [`${id}: ${m.scroll} px zum Scrollen`] : ['css/minigames.css', `${id}: ${m.scroll} px zu hoch (Scrollen nötig)`]));
      await page.click('.mg-cancel'); await page.waitForSelector('.minigame', { state: 'detached' });
    }
  }, { size })),
];
// zu viert nebeneinander, das hält auch ein kleiner Rechner aus
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
await browser.close(); srv.close();
process.exit(report.print() ? 1 : 0);
