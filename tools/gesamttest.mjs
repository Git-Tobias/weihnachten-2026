#!/usr/bin/env node
// Gesamttest (Playwright, ca. 6 Minuten):  node tools/gesamttest.mjs  [1440x900]  [--shots]
// Neues Spiel → nur den „!“-Markierungen folgen, immer die erste Antwort, jedes Rätsel/Minispiel wirklich lösen
// (einmal bewusst falsch, Kabelsalat über Tipps + Lösung) → Finale → Dorf danach → Titelbild mit Wiederholung.
// Meldet Sackgassen, „!“ ohne Fortschritt, verdeckte Figuren und Konsolenfehler. Exit-Code 1 bei Fehlern.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './lib/load.mjs';
const req = createRequire(import.meta.url);
let chromium;
for (const d of [ROOT, ...(process.env.NODE_PATH || '').split(':'), '/opt/node-tools'].filter(Boolean)) { try { ({ chromium } = req(req.resolve('playwright', { paths: [d] }))); break; } catch { /* weiter */ } }
if (!chromium) { console.log('Playwright fehlt. Einmalig: npm i --no-save playwright && npx playwright install chromium'); process.exit(2); }
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  try { r.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }).end(await readFile(join(ROOT, p))); } catch { r.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const SHOTS = process.argv.includes('--shots');
const [w, h] = (process.argv.slice(2).find((a) => /^\d+x\d+$/.test(a)) || '1920x1080').split('x').map(Number);
const OUT = join(ROOT, 'tools/out/gesamt'); if (SHOTS) await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h } });
const errors = [], warn = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
const shot = (n) => SHOTS && page.screenshot({ path: `${OUT}/${w}x${h}-${n}.png` });
const log = (...a) => console.log(...a);
const sleep = (ms) => page.waitForTimeout(ms);
const t0 = Date.now();

// Sperre bis Heiligabend überspringen (js/sperre.js), auch nach localStorage.clear()
await page.addInitScript(() => localStorage.setItem('frostwinkel.sperre.frei', '1'));
await page.goto(base);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForSelector('body.ready');
await shot('00-titel');
await page.click('[data-a="new"]');
await sleep(2500);
await shot('01-intro');
const skip = await page.$('.overlay.intro .intro-skip'); if (skip) await skip.click();

const st = () => page.evaluate(() => window.frostwinkel.state);
const hash = (s) => JSON.stringify([s.chapter, s.flags, s.gifts, [...s.notes].sort(), [...s.unlocked].sort()]);
const data = await page.evaluate(() => import('./js/data/story.js').then(async (m) => {
  const { puzzles } = await import('./js/data/puzzles.js');
  return { stations: m.stations, puzzles };
}));

// ── Löser je Minispiel ──
const solvers = {
  async quiz(title) {
    const p = Object.values(data.puzzles).find((q) => q.title === title);
    if (!p) throw new Error('Rätsel nicht gefunden: ' + title);
    if (p.game === 'zahlenschloss') { await sleep(300); for (const d of p.code) await page.keyboard.press(d); await page.keyboard.press('Enter'); await sleep(2500); return; }
    if (p.type === 'choice') {
      const wrongIdx = p.correct === 0 ? 1 : 0; // einmal bewusst falsch
      await page.click(`.mg-options .mg-option:nth-child(${wrongIdx + 1})`); await sleep(300);
      await page.click(`.mg-options .mg-option:nth-child(${p.correct + 1})`);
    } else {
      await page.fill('.mg-answer input', 'falsch'); await page.click('.mg-answer .btn'); await sleep(300);
      await page.fill('.mg-answer input', p.answers[0]); await page.click('.mg-answer .btn');
    }
    await sleep(1500);
  },
  async kabelsalat() { // Notausgang: 3 Tipps + Lösung schrauben alles fest
    for (let i = 0; i < 4; i++) { await page.click('.mg-hint-btn'); await sleep(250); }
    await sleep(2500);
  },
  async rollenrennen() {
    for (let round = 0; round < 8 && await page.$('.mg-card.rr'); round++) {
      const go = await page.$('.rr-go'); if (go) await go.click();
      let last = null, prev = null;
      for (let k = 0; k < 900 && await page.$('.mg-card.rr') && !(await page.$('.rr-go')); k++) {
        const cur = await page.evaluate(() => { const c = [...document.querySelectorAll('.rr-cell.lit')].find((x) => x.innerHTML); if (!c) return null; const cells = [...c.parentNode.children]; return { i: cells.indexOf(c), sym: c.innerHTML }; });
        if (cur && JSON.stringify(cur) !== JSON.stringify(last)) {
          if (prev) { if (cur.i === prev.i) await page.keyboard.press('a'); if (cur.sym === prev.sym) await page.keyboard.press('l'); }
          prev = cur;
        }
        last = cur;
        await sleep(40);
      }
      const sk = await page.$('.rr-skip'); if (sk && await page.$('.rr-go')) { await sk.click(); break; }
    }
    await sleep(2200);
  },
  async gitarre() {
    await page.evaluate(() => {
      window.__gs = [];
      const card = document.querySelector('.mg-card.gs');
      const btn0 = card.querySelector('.gs-btn');
      new MutationObserver((ms) => ms.forEach((m) => { const t = m.target; if (t.classList.contains('gs-pad') && t.classList.contains('lit') && btn0.disabled) window.__gs.push(+t.dataset.i); }))
        .observe(card, { attributes: true, subtree: true, attributeFilter: ['class'] });
    });
    await page.click('.gs-go');
    for (let k = 0; k < 400 && await page.$('.mg-card.gs:not(.solved)'); k++) {
      const ready = await page.evaluate(() => !document.querySelector('.mg-card.gs .gs-btn').disabled);
      if (ready) {
        const seq = await page.evaluate(() => { const s = window.__gs; window.__gs = []; return s; });
        for (const i of seq) { await page.keyboard.press(String(i + 1)); await sleep(120); }
        await sleep(400);
      } else await sleep(100);
    }
    await sleep(2200);
  },
  async wechselgeld() {
    let first = true;
    for (let k = 0; k < 12 && await page.$('.mg-card.wg:not(.solved)'); k++) {
      if (first) { await page.click('.wg-till .wg-money'); await page.click('.wg-give'); await sleep(300); await page.click('.wg-clear'); first = false; }
      for (let i = 0; i < 3; i++) { await page.click('.mg-card.wg .mg-foot .btn-ghost'); await sleep(120); }
      await page.click('.wg-give'); await sleep(1700);
    }
    await sleep(1200);
  },
  async memory() {
    const pairs = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.mm-card')];
      const key = (c) => { const s = c.querySelector('.mm-front svg'); return s.innerHTML.replace(/#[0-9a-f]{3,6}/gi, ''); };
      const m = {}; cards.forEach((c, i) => (m[key(c)] ||= []).push(i)); return Object.values(m);
    });
    await page.click(`.mm-card[data-i="${pairs[0][0]}"]`); await page.click(`.mm-card[data-i="${pairs[1][0]}"]`); await sleep(1200); // ein Fehlversuch
    for (const [a, b] of pairs) { await page.click(`.mm-card[data-i="${a}"]`); await page.click(`.mm-card[data-i="${b}"]`); await sleep(350); }
    await sleep(2000);
  },
  async brettspiel() { // einmal bewusst verlieren (2 + 6 = Weinglas), dann die Lösung ausspielen
    const { order } = data.stations.k1_brett.opts;
    const play = async (c) => { await page.click(`.bs-card[data-c="${c}"]`); await page.waitForFunction(() => !document.querySelector('.bs-undo') || !document.querySelector('.bs-undo').disabled || document.querySelector('.mg-card.solved')); };
    for (const c of [2, 6]) await play(c);
    if (!(await page.textContent('.bs-msg')).startsWith('Klirr')) warn.push('Brettspiel: Weinglas ohne Folgen');
    await page.click('.bs-reset');
    for (const c of order) await play(c);
    await sleep(2300);
  },
  async wuerfel() {
    const sol = data.stations.s1.opts.solution;
    for (const [k, v] of Object.entries(sol)) await page.click(`.wf-hero[data-h="${k}"] .wf-chip[data-v="${v}"]`);
    await page.click('.wf-check'); await sleep(3500);
  },
  async filmriss() {
    const rounds = data.stations.s2.opts.rounds.map((r) => r.options[r.correct]);
    for (const right of rounds) { await page.waitForSelector('.fr-options .mg-option:not(:disabled)'); await page.click(`.fr-options .mg-option:text-is("${right}")`); await sleep(1150); }
    await sleep(2600); await shot('s2-premiere'); await page.click('.btn-big:text("Film ab!")');
  },
  async badminton() {
    await page.click('.bm-go');
    for (let n = 0; n < 5000 && await page.$('.mg-card.bm'); n++) {
      const want = await page.evaluate(() => document.querySelector('.mg-card.bm')?.dataset.want || '');
      if (want && want !== 'nichts') { await sleep(260); await page.keyboard.press({ L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp' }[want]); await sleep(150); }
      else await sleep(40);
    }
  },
  async abflug() {
    for (const b of await page.$$('.ab-item')) { await b.click(); await sleep(80); }
    await shot('finale-checkliste'); await page.click('.ab-start', { force: true });
    await sleep(9000); await shot('finale-abflug');
    await page.waitForSelector('.outro.ending', { timeout: 20000 }); await sleep(2000); await shot('finale-ende');
    log('   Rekorde:', await page.$$eval('.ab-records div', (x) => x.map((d) => d.innerText.replace(/\s+/g, ' ')).join(' · ')));
    if (await page.$$eval('.ab-records div', (x) => x.length) !== 2) warn.push('Finale: Rekorde fehlen');
    await page.click('.ab-end button'); await sleep(900);
  },
};
async function solveCurrent() {
  const info = await page.evaluate(() => { const c = document.querySelector('.minigame .mg-card'); return { cls: c.className, title: c.querySelector('h2').textContent, kb: !!c.querySelector('.kb-tile') }; });
  const kind = ['bs', 'ab', 'bm', 'wf', 'fr', 'gs', 'wg', 'mm', 'rr'].find((k) => info.cls.split(' ').includes(k));
  const name = { bs: 'brettspiel', ab: 'abflug', bm: 'badminton', wf: 'wuerfel', fr: 'filmriss', gs: 'gitarre', wg: 'wechselgeld', mm: 'memory', rr: 'rollenrennen' }[kind] || (info.kb ? 'kabelsalat' : 'quiz');
  log(`   ▶ ${name}: ${info.title}`);
  await sleep(300); await shot(`spiel-${name}-${info.title.replace(/[^\wäöüß]+/gi, '_').slice(0, 30)}`);
  await solvers[name](info.title);
}

/** Dialoge durchklicken, immer erste Antwort; Minispiele lösen; Belohnungen bestätigen. */
async function talk(id) {
  if (id) await page.evaluate((i) => { import('./js/engine.js').then((m) => m.interact(i)); }, id);
  await sleep(300);
  let idle = 0;
  for (let k = 0; k < 900 && idle < 4; k++) {
    if (await page.$('.minigame .mg-card')) { idle = 0; await solveCurrent(); continue; }
    const rw = await page.$('.overlay.reward button');
    if (rw) { idle = 0; await sleep(800); const g = await page.evaluate(() => document.querySelector('.rc-text').textContent); log('   🎁', g); await shot(`belohnung-${g.split(' ')[0]}-${(await st()).notes.length}`); await rw.click(); await sleep(500); continue; }
    if (await page.evaluate(() => !document.getElementById('dialog').classList.contains('hidden'))) {
      idle = 0;
      const ch = await page.$$('.dlg-choice');
      if (ch.length) { log('   wähle:', (await ch[0].textContent()).slice(1)); await ch[0].click(); } else await page.keyboard.press('Enter');
      await sleep(80);
      continue;
    }
    idle++; await sleep(250);
  }
}

// Intro-Dialog
await sleep(800);
await talk(null).catch(() => {});
let s = await st();
const seen = new Map();
let lastChapter = -1;
for (let iter = 0; iter < 200 && !s.flags.abgeflogen; iter++) {
  if (s.chapter !== lastChapter) {
    lastChapter = s.chapter;
    const tick = await page.evaluate(() => document.querySelector('#hud .ticker-track span').textContent.split('   ✦   '));
    log(`\n═══ Kapitel ${s.chapter} (${Math.round((Date.now() - t0) / 1000)} s) · Ticker: ${tick.slice(0, tick.length / 2).length} Meldungen`);
  }
  // Kamerafahrt zum neuen Ort abwarten (js/world.js)
  if (!(await page.waitForFunction(() => !document.querySelector('.loc.fresh'), null, { timeout: 15000 }).catch(() => null))) warn.push('Kamerafahrt endet nicht');
  const att = await page.evaluate(() => [...document.querySelectorAll('.loc:not(.locked) .hs.attention:not(.gone)')].map((g) => {
    const r = g.getBoundingClientRect(); return { id: g.dataset.hs, loc: g.closest('.loc').dataset.loc, sx: r.left + r.width / 2 };
  }));
  if (!att.length) { warn.push(`Sackgasse: kein „!“ in Kapitel ${s.chapter}`); break; }
  const hs = hash(s);
  const pick = att.find((a) => (seen.get(a.id + hs) || 0) < 1) || att.find((a) => (seen.get(a.id + hs) || 0) < 2);
  if (!pick) { warn.push(`Schleife: „!“ bei ${att.map((a) => a.id)} bringt nichts`); break; }
  seen.set(pick.id + hs, (seen.get(pick.id + hs) || 0) + 1);
  await page.evaluate((sx) => import('./js/world.js').then((m) => m.scrollToWorldX(m.viewCenterWorld() + (sx - innerWidth / 2) / (innerHeight / 1080), true)), pick.sx);
  await sleep(450);
  // verdeckt? Mittelpunkt der Figur muss die Figur selbst treffen
  const hit = await page.evaluate(async (id) => {
    const { hotspotAt } = await import('./js/world.js');
    const g = document.querySelector(`[data-hs="${id}"]`); const r = g.getBoundingClientRect();
    const inView = r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
    return { inView, hit: hotspotAt(r.left + r.width / 2, r.top + r.height * 0.6)?.dataset.hs || 'nichts' };
  }, pick.id);
  if (!hit.inView) warn.push(`${pick.id}: nicht ganz im Bild`);
  if (hit.hit !== pick.id) warn.push(`${pick.id}: Mittelpunkt trifft „${hit.hit}“`);
  log(`→ ${pick.id} (${pick.loc})`);
  await talk(pick.id);
  const s2 = await st();
  if (hash(s2) === hs) warn.push(`„!“ bei ${pick.id} ohne Fortschritt (Kapitel ${s.chapter})`);
  s = s2;
}
log(`\nabgeflogen: ${!!s.flags.abgeflogen} · Kapitel ${s.chapter} · Geschenke ${Object.keys(s.gifts).length}/9 · Dauer ${Math.round((Date.now() - t0) / 1000)} s`);
await sleep(600); await shot('nachher-dorf');
log('Ticker danach:', await page.evaluate(() => { const t = document.querySelector('#hud .ticker-track span').textContent.split('   ✦   '); return t.slice(0, t.length / 2).join(' | '); }));
for (const id of ['buergermeister', 'henk', 'frieda', 'udo']) { await page.evaluate((i) => { import('./js/engine.js').then((m) => m.interact(i)); }, id); await sleep(500); log(`   ${id}:`, await page.textContent('#dialog .dlg-text').catch(() => '?')); await sleep(2500); await shot(`nachher-${id}`); await talk(null).catch(() => {}); for (let i = 0; i < 4; i++) await page.keyboard.press('Enter'); await sleep(300); }
// Titelbild nach dem Finale
await page.reload(); await page.waitForSelector('body.ready'); await sleep(900);
await shot('titel-nachher');
log('Titel:', (await page.textContent('.title-card')).replace(/\s+/g, ' ').trim());
await page.click('[data-a="replay"]'); await sleep(3000); await shot('titel-replay');
await page.click('.outro .intro-skip'); await sleep(1500); await page.click('.ab-end button'); await sleep(1000);
log('Nach Replay modal offen:', await page.evaluate(() => document.body.classList.contains('modal-open')));
log('Hinweise:', warn.length ? '\n  ' + [...new Set(warn)].join('\n  ') : 'keine');
log('Konsole:', errors.length ? errors : 'sauber');
await browser.close(); srv.close();
const ok = s.flags.abgeflogen && Object.keys(s.gifts).length === 9 && !errors.length && !warn.some((x) => /Sackgasse|Schleife/.test(x));
log(`\nERGEBNIS: ${ok ? 'OK' : 'FEHLER'}`);
process.exit(ok ? 0 : 1);
