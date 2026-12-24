#!/usr/bin/env node
// Zufallstest (Playwright, ca. 3 Minuten):  node tools/zufall.mjs  [Durchläufe, Standard 6]  [--seed=1]
// Spielt das ganze Spiel in zufälliger Reihenfolge: beliebige Figuren anklicken, beliebige Antworten, „Später“, falsche Lösungen,
// alle Tipps bis zur Lösung, Notizbuch/Menü zwischendurch, Neuladen an jeder Stelle. Die Zeit läuft dabei 12× schneller.
// Reaktions- und Merkspiele sind durch eine Attrappe ersetzt (die echten spielen gesamttest.mjs und fehlversuche.mjs).
// Meldet Sackgassen (kein „!“ mehr), Konsolenfehler, hängende Fenster, Gespräche außerhalb des Bildes und nie erreichte Dialoge.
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
const RUNS = +(process.argv.slice(2).find((a) => /^\d+$/.test(a)) || 6);
const SEED = +(process.argv.find((a) => a.startsWith('--seed='))?.slice(7) || 1);
const SIZES = [[1920, 1080], [1440, 900], [1536, 730]];
const ATTRAPPE = ['rollenrennen', 'gitarre', 'wechselgeld', 'memory', 'badminton', 'filmriss', 'abflug'];
const STUB = `import { frame } from './shared.js';
export const takeoff = async () => {};
export const start = (host, o = {}) => new Promise((r) => { const { foot } = frame(host, { title: o.title || 'Attrappe', who: o.who, onCancel: () => r(false) });
  foot.innerHTML = '<button class="btn stub-win">Geschafft</button>'; foot.firstChild.onclick = () => r(true); });`;

const browser = await chromium.launch();
const report = createReport();
const seen = new Set(), picked = new Set(); // über alle Durchläufe: gehörte Zeilen, gewählte Antworten

async function run(n) {
  let s = (SEED * 1000 + n) >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const one = (a) => a[Math.floor(rnd() * a.length)];
  const [w, h] = SIZES[n % SIZES.length];
  const R = report.section(`Durchlauf ${n + 1} (${w}×${h})`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => {
    localStorage.setItem('frostwinkel.sperre.frei', '1');
    for (const k of ['setTimeout', 'setInterval']) { const f = window[k]; window[k] = (fn, ms = 0, ...a) => f(fn, ms / 12, ...a); }
  });
  for (const g of ATTRAPPE) await ctx.route(`**/js/minigames/${g}.js`, (r) => r.fulfill({ contentType: 'text/javascript', body: STUB }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => R.err(null, `Skriptfehler: ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) R.err(null, `Konsole: ${m.text()}`); });
  const way = []; // letzte Schritte für die Fehlermeldung
  const fail = (m) => R.err(null, `${m} · Weg: ${way.slice(-6).join(' → ')}`);
  const reload = async (where) => {
    way.push(`neu geladen (${where})`);
    await page.reload(); await page.waitForSelector('body.ready #title');
    await page.click('#title [data-a="continue"]'); await page.waitForSelector('#title', { state: 'detached' });
  };
  const look = () => page.evaluate(() => {
    const q = (x) => document.querySelector(x);
    const d = q('#dialog'), inDlg = !d.classList.contains('hidden');
    d.getAnimations().forEach((a) => a.finish()); // Einblenden überspringen, sonst misst man mitten in der Bewegung
    const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
    return {
      kind: q('.minigame .mg-card') ? 'game' : q('.overlay.reward button') ? 'reward' : q('#intro') ? 'intro' : inDlg ? 'dialog' : document.body.classList.contains('modal-open') ? 'modal' : 'world',
      text: inDlg ? q('.dlg-text').textContent : '', next: !!q('.dlg-next.show'),
      choices: [...document.querySelectorAll('.dlg-choice')].map((c) => c.lastChild.textContent),
      out: inDlg && d.classList.contains('in') ? [q('.dlg-box'), ...document.querySelectorAll('.dlg-choice')].some((e) => { const [a, b, c, f] = r(e); return a < 0 || b < 0 || c > innerWidth + 1 || f > innerHeight + 1; }) : false,
      card: q('.minigame .mg-card') ? r(q('.minigame .mg-card')) : null, solved: !!q('.mg-card.solved'),
    };
  });
  const state = () => page.evaluate(() => window.frostwinkel.state);

  async function game() {
    const title = await page.textContent('.minigame h2').catch(() => null);
    if (!title) return;
    const c = await page.evaluate(() => { const r = document.querySelector('.minigame .mg-card')?.getBoundingClientRect(); return r && [r.top, r.bottom, innerHeight]; });
    if (c && (c[0] < -1 || c[1] > c[2] + 1)) fail(`„${title}“ ragt aus dem Bild`);
    const click = (sel) => page.click(sel, { timeout: 1500, force: true }).catch(() => {});
    const dice = rnd();
    if (dice < 0.25) { way.push(`${title}: später`); return click('.mg-cancel'); }
    if (dice < 0.3) return reload(title);
    way.push(`${title}: gelöst`);
    if (await page.$('.stub-win')) return click('.stub-win');
    // falsch raten, dann alle Tipps, dann „Lösung zeigen“
    if (await page.$('.mg-answer input')) { await page.fill('.mg-answer input', 'quatsch').catch(() => {}); await click('.mg-answer .btn'); }
    if (await page.$('.zs-open')) await click('.zs-open');
    for (let i = 0; i < 8 && await page.$('.mg-hint-btn'); i++) await click('.mg-hint-btn');
    // force: ohne Grafikkarte ruckelt der Testbrowser so stark, dass Playwright sonst vergeblich auf Stillstand wartet
    const go = await page.$('.mg-foot > .btn:last-child');
    for (let i = 0, ok = !go; i < 4 && !ok; i++) ok = await go.click({ timeout: 1500, force: true }).then(() => true).catch(() => false);
    if (!(await page.waitForSelector('.minigame', { state: 'detached', timeout: 15000 }).then(() => true).catch(() => false))) fail(`„${title}“ endet nach der Lösung nicht`);
  }

  try {
    await page.goto(base); await page.waitForSelector('body.ready #title');
    await page.click('[data-a="new"]');
    await page.click('.intro-skip', { timeout: 5000 }).catch(() => {});
    let stuck = 0, last = '', steps = 0;
    for (; steps < 4000; steps++) {
      const v = await look();
      if (v.kind === 'dialog') {
        if (v.out) fail(`Gespräch ragt aus dem Bild: „${v.text.slice(0, 50)}“ (${v.choices.length} Antworten)`);
        if (v.choices.length || v.next) { seen.add(v.text); }
        if (rnd() < 0.006) { await reload(`Gespräch „${v.text.slice(0, 25)}“`); continue; }
        if (v.choices.length) {
          const i = Math.floor(rnd() * v.choices.length);
          picked.add(v.choices[i]); way.push(`„${v.choices[i].slice(0, 30)}“`);
          await page.keyboard.press(String(i + 1));
        } else await page.keyboard.press('Enter');
        const key = v.text + v.choices; if (key === last) { stuck++; await page.waitForTimeout(10); } else stuck = 0; last = key;
        if (stuck > 150) { fail(`Gespräch hängt: „${v.text.slice(0, 60)}“`); break; }
        continue;
      }
      if (v.kind === 'reward') { if (rnd() < 0.15) await reload('Belohnung'); else await page.click('.overlay.reward button', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(60); continue; }
      if (v.kind === 'game') { if (v.solved) await page.waitForTimeout(60); else await game(); continue; }
      if (v.kind !== 'world') { await page.waitForTimeout(40); if (last === v.kind) stuck++; else stuck = 0; last = v.kind; if (stuck > 100) { fail(`Fenster bleibt offen: ${v.kind}`); break; } continue; }
      // kurz warten: nach dem Gespräch startet evtl. gleich eine Station
      await page.waitForTimeout(40); if ((await look()).kind !== 'world') continue;
      const st = await state();
      if (st.flags.abgeflogen && rnd() < 0.05) break;
      const hs = await page.evaluate(() => [...document.querySelectorAll('.loc:not(.locked) [data-hs]:not(.gone)')].map((g) => ({ id: g.dataset.hs, a: g.classList.contains('attention') })));
      if (!st.flags.abgeflogen && !hs.some((x) => x.a)) { fail(`Sackgasse in Kapitel ${st.chapter}: kein „!“`); break; }
      const r = rnd();
      if (r < 0.02) { await reload('Dorf'); continue; }
      if (r < 0.05) { await page.click(one(['#btn-notebook', '#btn-board'])); await page.keyboard.press('Escape'); continue; }
      if (r < 0.06) { await page.click('#btn-menu'); await page.click('#title [data-a="continue"]'); await page.waitForSelector('#title', { state: 'detached' }); continue; }
      const t = one(rnd() < 0.65 && hs.some((x) => x.a) ? hs.filter((x) => x.a) : hs);
      way.push(t.id);
      // hinfahren und wirklich klicken; läuft gerade jemand davor, noch mal, sonst direkt ansprechen
      let ok = false;
      for (let k = 0; k < 3 && !ok; k++) {
        const p = await page.evaluate(async (id) => {
          const m = await import('./js/world.js'); const g = document.querySelector(`[data-hs="${id}"]`);
          m.scrollToLoc(g.closest('.loc').dataset.loc, true); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); // Läufer stehen erst richtig, wenn ihr Ort im Bild ist
          const b = g.getBoundingClientRect(); m.scrollToWorldX(m.viewCenterWorld() + (b.left + b.width / 2 - innerWidth / 2) / (innerHeight / 1080), true);
          const a = g.getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height * 0.6 };
        }, t.id);
        await page.mouse.click(p.x, p.y);
        ok = !!(await page.waitForFunction(() => document.body.classList.contains('modal-open'), null, { timeout: 400 }).catch(() => null));
      }
      if (!ok) { R.warn(null, `${t.id}: Klick auf die Mitte trifft nichts`); await page.evaluate((id) => { import('./js/engine.js').then((m) => m.interact(id)); }, t.id); await page.waitForTimeout(60); }
    }
    const st = await state();
    if (!st.flags.abgeflogen) fail(`Finale nicht erreicht (Kapitel ${st.chapter}, ${Object.keys(st.gifts).length} Geschenke, ${steps} Schritte)`);
    if (Object.keys(st.gifts).length !== 9) fail(`${Object.keys(st.gifts).length} statt 9 Geschenke`);
    R.info(`${steps} Schritte`);
  } catch (e) { fail(`Abgebrochen: ${e.message.split('\n')[0]}`); }
  await ctx.close();
}

for (let i = 0; i < RUNS; i += 3) await Promise.all([0, 1, 2].filter((k) => i + k < RUNS).map((k) => run(i + k)));

// Was kam nie vor? (Hinweis, kein Fehler: Zufall)
const R = report.section('Abdeckung');
const { dialogs } = await import('../js/data/story.js');
const texts = Object.entries(dialogs).flatMap(([id, l]) => l.filter((x) => x.text).map((x) => [id, x.text]));
const choices = Object.values(dialogs).flatMap((l) => l.flatMap((x) => (x.choices || []).map((c) => c.text)));
const miss = texts.filter(([, t]) => !seen.has(t));
R.info(`${texts.length - miss.length} von ${texts.length} Textzeilen gehört, ${new Set(choices.filter((c) => picked.has(c))).size} von ${new Set(choices).size} Antworten gewählt`);
if (miss.length) console.log(`Nie gehört: ${[...new Set(miss.map(([id]) => id))].join(', ')}`);
await browser.close(); srv.close();
process.exit(report.print() ? 1 : 0);
