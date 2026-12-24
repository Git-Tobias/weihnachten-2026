#!/usr/bin/env node
// Fehlversuche-Test (Playwright, ca. 1 Minute):  node tools/fehlversuche.mjs
// Spielt jedes Minispiel absichtlich schlecht: viele Fehler hintereinander, alle Tipps, dann mit der versprochenen Erleichterung gewinnen.
// Nur einzelne Stationen:  node tools/fehlversuche.mjs b1 k1_brett
// Prüft, dass jede Hilfe wirklich kommt, nichts hängen bleibt und sich jedes Spiel danach noch gewinnen lässt.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname } from 'node:path';
import { createReport } from './lib/report.mjs';
import { ROOT } from './lib/load.mjs';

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
const { stations } = await import('../js/data/story.js');
const { puzzles } = await import('../js/data/puzzles.js');

/** Station starten (Wartezeiten 8× schneller), fn(page, R) spielt, danach muss das Spiel mit true enden */
const nur = process.argv.slice(2);
async function spiel(id, fn) {
  if (nur.length && !nur.includes(id)) return;
  const R = report.section(`${id}: ${stations[id].opts?.title || puzzles[stations[id].puzzle]?.title || stations[id].game}`);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    localStorage.setItem('frostwinkel.sperre.frei', '1');
    const f = window.setTimeout; window.setTimeout = (fn2, ms = 0, ...a) => f(fn2, ms / 8, ...a);
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => R.err(null, `Skriptfehler: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') R.err(null, `Konsole: ${m.text()}`); });
  try {
    await page.goto(base); await page.waitForSelector('body.ready #title');
    await page.evaluate(async (i) => {
      document.getElementById('title').remove();
      const { stations: s } = await import('./js/data/story.js'); const { puzzles: p } = await import('./js/data/puzzles.js');
      const st = s[i]; window.__ok = 'offen';
      import('./js/engine.js').then((m) => (st.puzzle ? m.runGame(p[st.puzzle].game || 'quiz', p[st.puzzle]) : m.runGame(st.game, { ...st.opts, station: i, test: true }))).then((v) => { window.__ok = v; });
    }, id);
    await page.waitForSelector('.mg-card');
    await fn(page, R);
    if (!(await page.waitForFunction(() => window.__ok === true, null, { timeout: 8000 }).catch(() => null))) R.err(null, `endet nicht mit Erfolg (${await page.evaluate(() => window.__ok)})`);
  } catch (e) { R.err(null, `Abgebrochen: ${e.message.split('\n')[0]}`); }
  await ctx.close();
}
const frei = (page, sel) => page.waitForFunction((s) => { const b = document.querySelector(s); return b && !b.disabled; }, sel);
const tipps = async (page, R, n = 3) => { // alle Tipps + Lösung, danach passt die Karte noch ins Bild
  for (let i = 0; i <= n; i++) await page.click('.mg-hint-btn');
  if (!(await page.$('.mg-solution'))) R.err(null, 'Lösung erscheint nach allen Tipps nicht');
  const r = await page.evaluate(() => { const b = document.querySelector('.mg-card').getBoundingClientRect(); return b.top >= -1 && b.bottom <= innerHeight + 1; });
  if (!r) R.err(null, 'Karte ragt mit allen Tipps aus dem Bild');
};
const quiz = (id) => () => spiel(id, async (page, R) => {
  const p = puzzles[stations[id].puzzle];
  if (p.game === 'zahlenschloss') { for (let i = 0; i < 4; i++) { await page.click('.zs-up'); await page.click('.zs-open'); } }
  else if (p.type === 'choice') { // jede falsche Antwort anklicken
    for (let i = 0; i < p.options.length; i++) if (i !== p.correct) await page.click(`.mg-option:nth-child(${i + 1})`);
    if (await page.$$eval('.mg-option:not(:disabled)', (x) => x.length) !== 1) R.err(null, 'Falsche Antworten bleiben wählbar');
  } else for (const a of ['', '   ', '???', 'falsch', p.answers[0].slice(0, -1)]) { await page.fill('.mg-answer input', a); await page.press('.mg-answer input', 'Enter'); }
  if (await page.$('.mg-card.solved')) return R.err(null, 'Falsche Antwort gilt als richtig');
  await tipps(page, R);
  await page.click('.mg-foot > .btn');
});

const jobs = [
  () => spiel('s3', async (page, R) => { // einen ganzen Satz verlieren, dann gewinnen
    await page.click('.bm-go');
    if (!(await page.waitForFunction(() => /Satz für Udo/.test(document.querySelector('.bm-msg').textContent), null, { timeout: 45000 }).catch(() => null))) return R.err(null, 'Udo gewinnt keinen Satz');
    for (let n = 0; n < 4000 && await page.$('.mg-card.bm:not(.solved)'); n++) {
      const want = await page.evaluate(() => document.querySelector('.mg-card.bm')?.dataset.want || '');
      if (want === 'nichts' || want === 'U') R.err(null, 'Nach einem verlorenen Satz kommen noch Schneebälle oder Hochbälle');
      if (want && want !== 'nichts') { await page.waitForTimeout(330); await page.keyboard.press({ L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp' }[want]); await page.waitForTimeout(40); } else await page.waitForTimeout(25);
    }
  }),
  () => spiel('m2', async (page, R) => { // viermal verlieren, dann im Windschatten ins Ziel
    for (let i = 0; i < 4; i++) { await page.click('.rr-go'); await page.waitForSelector('.rr-go', { timeout: 30000 }); }
    if (!/nur noch die Symbole/.test(await page.textContent('.rr-msg'))) R.err(null, 'Nach 3 Niederlagen fehlt die Erleichterung „nur Symbole“');
    if (!(await page.$('.rr-skip'))) return R.err(null, 'Nach 4 Niederlagen fehlt der Windschatten');
    await page.click('.rr-skip');
  }),
  () => spiel('b1', async (page, R) => { // dreimal falsch, danach kürzere Folge
    const lights = () => page.$$eval('.gs-progress span', (x) => x.length);
    await page.evaluate(() => { window.__gs = []; const c = document.querySelector('.mg-card.gs'), b0 = c.querySelector('.gs-btn');
      new MutationObserver((ms) => ms.forEach(({ target: t, oldValue }) => { if (t.classList.contains('gs-pad') && t.classList.contains('lit') && !/lit/.test(oldValue || '') && b0.disabled) window.__gs.push(+t.dataset.i); })).observe(c, { attributes: true, subtree: true, attributeOldValue: true, attributeFilter: ['class'] }); });
    const vorher = await lights();
    await page.click('.gs-go');
    for (let k = 0; k < 40 && !(await page.$('.mg-card.solved')); k++) {
      if (!(await frei(page, '.gs-btn').catch(() => null))) break;
      const seq = await page.evaluate(() => { const s = window.__gs; window.__gs = []; return s; });
      if (k < 4) { await page.keyboard.press(String((seq[0] + 1) % 4 + 1)); await page.waitForTimeout(60); await page.evaluate(() => { window.__gs = []; }); continue; } // der eigene falsche Griff zählt nicht zur Folge
      if (k === 4 && !((await lights()) < vorher)) R.err(null, 'Nach 3 Fehlern wird die Folge nicht kürzer');
      for (const i of seq) await page.keyboard.press(String(i + 1));
      await page.waitForTimeout(40);
    }
  }),
  () => spiel('b2', async (page, R) => { // 6 Fehlgriffe → spicken, dann lösen
    const pairs = await page.evaluate(() => { const m = {}; document.querySelectorAll('.mm-card').forEach((c, i) => { (m[c.querySelector('.mm-front svg').innerHTML.replace(/#[0-9a-f]{3,6}/gi, '')] ||= []).push(i); }); return Object.values(m); });
    const zu = () => page.waitForFunction(() => !document.querySelector('.mm-card.open:not(.done), .mm-card.peek'));
    for (let i = 0; i < 6; i++) { await page.click(`.mm-card[data-i="${pairs[0][0]}"]`); await page.click(`.mm-card[data-i="${pairs[1][0]}"]`); await page.waitForTimeout(40); await zu(); }
    const peek = await page.waitForSelector('.mg-foot button', { timeout: 2000 }).catch(() => null);
    if (!peek) R.err(null, 'Nach 6 Fehlgriffen fehlt „Kurz spicken“'); else { await peek.click(); await page.waitForTimeout(60); await zu(); }
    for (const p of pairs) for (const i of p) await page.click(`.mm-card[data-i="${i}"]`);
  }),
  () => spiel('s2', async (page, R) => { // in jeder Runde alles Falsche zuerst
    const rounds = stations.s2.opts.rounds;
    for (const [n, r] of rounds.entries()) {
      await page.waitForFunction((k) => document.querySelector('.fr-count').textContent.includes(`Schnipsel ${k} `), n + 1);
      if (n >= 2 && !/gestrichen/.test(await page.textContent('.fr-status'))) R.err(null, 'Lotte streicht nach vielen Fehlern keine Antwort');
      for (const b of await page.$$('.fr-options .mg-option:not(:disabled)')) if ((await b.textContent()) !== r.options[r.correct]) await b.click();
      await page.click(`.fr-options .mg-option:text-is("${r.options[r.correct]}")`);
    }
    await page.click('.btn-big:text("Film ab!")', { force: true });
  }),
  () => spiel('s1', async (page, R) => { // neunmal falsch, Bodo legt Würfe fest, dann Tipps + Lösung
    const falsch = { ritter: 1, zauberin: 6, barde: 11, zwergin: 15, waldlaeuferin: 20 };
    for (const [k, v] of Object.entries(falsch)) await page.click(`.wf-hero[data-h="${k}"] .wf-chip[data-v="${v}"]`);
    for (let i = 0; i < 9; i++) {
      if (await page.$('.wf-check:disabled')) for (const box of await page.$$('.wf-hero:not(.locked)')) { if (!(await box.$('.wf-chip.on'))) await (await box.$('.wf-chip:not(.used):not(.on)')).click(); }
      await page.click('.wf-check');
      if (i === 3 && !(await page.$('.wf-clue.bad'))) R.err(null, 'Nach 3 Fehlern sind falsche Aussagen nicht markiert');
      if (await page.$('.mg-card.solved')) return;
    }
    if (!(await page.$('.wf-hero.locked'))) R.err(null, 'Nach 6 Fehlern legt Bodo keinen Wurf fest');
    await tipps(page, R); await page.click('.mg-foot > .btn');
  }),
  () => spiel('k1_brett', async (page, R) => { // sechsmal verlieren, dann Lösung ausspielen
    const karte = async (c) => { await page.click(`.bs-card[data-c="${c}"]`); await frei(page, '.bs-undo'); };
    for (let i = 0; i < 6; i++) { await karte(2); await karte(6); if (!/Klirr/.test(await page.textContent('.bs-msg'))) R.err(null, 'Weinglas ohne Folgen'); await page.click('.bs-reset'); }
    if ((await page.$$('.bs-card.pinned')).length !== 2) R.err(null, 'Nach 6 Fehlern sind nicht zwei Karten verraten');
    for (const c of [6, 2, 5, 4, 3]) await karte(c); // letzte zwei Karten vertauscht, dann einzeln zurück
    for (let i = 0; i < 2; i++) await page.click('.bs-undo');
    await tipps(page, R); await page.click('.mg-foot > .btn');
    await page.waitForFunction(() => window.__ok === true, null, { timeout: 20000 }); // nicht auf .solved warten: im Zeitraffer nur ca. 240 ms zu sehen
  }),
  () => spiel('k2_kasse', async (page, R) => { // je Kunde zu viel, zu wenig, dann drei Tipps
    for (let n = 0; n < 5; n++) {
      await page.click('.wg-give'); await page.click('.wg-till .wg-money'); await page.click('.wg-till .wg-money'); await page.click('.wg-give');
      if (/\?/.test(await page.textContent('.wg-sum'))) R.err(null, 'Nach 2 Fehlern steht die Summe nicht auf dem Bon');
      for (let i = 0; i < 3; i++) await page.click('.mg-foot .btn');
      await page.click('.wg-give');
      await page.waitForFunction((k) => document.querySelectorAll('.wg-count .done').length > k || !document.querySelector('.mg-card:not(.solved)'), n);
    }
  }),
  () => spiel('m1', async (page, R) => { for (let i = 0; i < 24; i++) await page.click(`.kb-tile[data-i="${i}"]`); if (await page.$('.mg-card.solved')) return; await tipps(page, R); }),
  ...Object.keys(stations).filter((id) => stations[id].puzzle).map(quiz),
];
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
await browser.close(); srv.close();
process.exit(report.print() ? 1 : 0);
