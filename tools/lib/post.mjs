// Vorab-Seite post.html: Texte und Zeiten (check.mjs, ohne Browser) und Ablauf auf Handygrößen (smoke.mjs).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './load.mjs';

const zeit = (s) => new Date(s).getTime();

export async function checkPost(R) {
  const F = 'js/data/post.js';
  const p = await import('../../js/data/post.js');
  const { sperre } = await import('../../js/data/sperre.js');
  const { introCaptions } = await import('../../js/data/story.js');
  const { szene } = await import('../../js/art/postszene.js');
  if (!(zeit(p.ueberflug) < zeit(sperre.ab))) R.err(F, 'ueberflug muss vor dem Spielstart (ab in sperre.js) liegen');
  const uhr = p.ueberflug.slice(11, 16);
  if (!introCaptions[0].includes(uhr)) R.err('js/data/story.js', `Intro nennt eine andere Uhrzeit als ueberflug in post.js (${uhr})`);
  for (const t of [p.brief.absaetze.join(' '), p.phasen.alarm.text]) if (!t.includes(uhr)) R.err(F, `Text nennt nicht die Überflug-Zeit ${uhr}: „${t.slice(0, 40)}…“`);
  const stunde = `${Number(sperre.ab.slice(11, 13))} Uhr`;
  for (const t of [p.brief.termin, p.phasen.vorher.sub, sperre.texte.sub, readFileSync(join(ROOT, 'post.html'), 'utf8')]) if (!t.includes(stunde)) R.err(F, `Startzeit ${stunde} fehlt in „${t.slice(0, 40)}“`);
  p.aufgaben.forEach((a, i) => { if (!(zeit(a.ab) > (i ? zeit(p.aufgaben[i - 1].ab) : 0))) R.err(F, `Aufgabe „${a.jetzt}“: ab ungültig oder nicht aufsteigend`); });
  const svg = szene(p.leute);
  p.aufgaben.filter((a) => a.teil).forEach((a) => { if (!svg.includes(`data-teil="${a.teil}"`)) R.err(F, `Teil „${a.teil}“ fehlt in js/art/postszene.js`); });
  Object.keys(p.leute).forEach((id) => { if (!svg.includes(`data-wer="${id}"`)) R.err(F, `Figur „${id}“ fehlt in js/art/postszene.js`); });
  // Vor Spielbeginn nichts verraten
  const vorab = JSON.stringify([p.brief, p.phasen.vorher, p.aufgaben, p.leute, p.phasen.alarm, p.alarmSprueche, sperre.texte.text]);
  const verrat = vorab.match(/Geschenk|Notlandung|Absturz|abgestürzt|Schlitten|Rätsel|Lösung/i);
  if (verrat) R.err(F, `verrät vorab zu viel: „${verrat[0]}“`);
}

const HANDYS = [['handy', 390, 664], ['klein', 360, 560], ['gross', 430, 860], ['quer', 844, 390]];

export async function testPost(browser, base, R, shots) {
  const { sperre } = await import('../../js/data/sperre.js');
  const { aufgaben } = await import('../../js/data/post.js');
  /** Seite, deren Uhr s Sekunden nach dem Spielstart steht (negativ = davor) */
  const um = (s) => { const d = new Date(zeit(sperre.ab) + s * 1000); return `post.html?zeit=${new Date(d - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 19)}`; };
  const fertig = aufgaben.filter((a) => zeit(a.ab) <= zeit(sperre.ab) - 5400e3).length; // 90 Minuten vorher, wie V
  const fall = async (name, w, h, pfad, tun, { touch = w < 1100, neu = false } = {}) => {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const page = await c.newPage();
    page.setDefaultTimeout(8000);
    const err = (m) => R.err('js/post.js', `${name}: ${m}`);
    page.on('pageerror', (e) => err(`Skriptfehler: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') err(`Konsole: ${m.text()}`); });
    try {
      if (!neu) await page.addInitScript((k) => localStorage.setItem(k, '1'), `frostwinkel.post.gelesen.${sperre.ab}`);
      await page.goto(base + pfad);
      await page.waitForSelector('body.ready', { timeout: 15000 });
      await tun(page, err);
      if (shots) await page.screenshot({ path: join(shots, `post-${name}.png`) });
    } catch (e) { err(`Ablauf abgebrochen: ${e.message.split('\n')[0]}`); }
    await c.close();
  };
  /** Kopf, Fußleiste und Breite passen, Knöpfe sind erreichbar */
  const passt = async (page, err) => (await page.evaluate(() => {
    const m = [], r = (id) => document.getElementById(id).getBoundingClientRect();
    if (document.documentElement.scrollWidth > innerWidth) m.push('Seite ist breiter als der Bildschirm');
    for (const id of ['zaehler', 'sub', 'text', 'fuss']) { const b = r(id); if (b.left < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) m.push(`#${id} ragt über den Rand`); }
    if (r('kopf').bottom > r('fuss').top) m.push('Kopf überdeckt die Fußleiste');
    for (const id of ['brief', 'plan', 'ton']) { const b = r(id); if (!document.getElementById(id).contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))) m.push(`#${id} ist verdeckt`); }
    return m;
  })).forEach(err);
  const phase = (page) => page.evaluate(() => document.body.dataset.phase);

  const V = um(-5400), A = um(-600), O = um(60);
  const faelle = [
    ['brief', 360, 560, um(-109800), async (page, err) => {
      await page.click('.umschlag');
      await page.waitForSelector('.brief [data-zu]');
      const zu = page.locator('.brief [data-zu]');
      await zu.scrollIntoViewIfNeeded();
      await zu.click();
      if (await page.$('.karte-huelle')) err('Brief lässt sich nicht schließen');
      if ((await page.getAttribute('#ton', 'aria-label')) !== 'Musik aus') err('Musik startet nicht mit dem Brief');
      await page.reload(); await page.waitForSelector('body.ready');
      if (await page.$('.karte-huelle')) err('Umschlag kommt beim zweiten Besuch wieder');
      const z = await page.$$eval('#zaehler b', (x) => x.map((b) => b.textContent).join(':'));
      if (!/^1:06:(29|30):/.test(z)) err(`Countdown zeigt ${z} statt 1:06:29:…`);
    }, { neu: true }],
    ...HANDYS.flatMap(([n, w, h]) => [[n, w, h, V, async (page, err) => {
      await passt(page, err);
      await page.evaluate(() => document.querySelector('[data-wer="gustav"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
      await page.waitForTimeout(350);
      const b = await page.evaluate(() => { const r = document.getElementById('blase').getBoundingClientRect(); return document.getElementById('blase').classList.contains('da') && r.left >= 0 && r.right <= innerWidth && r.top >= 0; });
      if (!b) err('Sprechblase fehlt oder ragt über den Rand');
      await page.click('#plan');
      if ((await page.$$('.liste .fertig')).length !== fertig) err(`Aufgabenliste zeigt nicht ${fertig} erledigte Aufgaben`);
      await page.click('.liste [data-zu]');
    }], [`${n}-alarm`, w, h, A, async (page, err) => { if ((await phase(page)) !== 'alarm') err('kein Alarm 10 Minuten vor dem Start'); await passt(page, err); await page.waitForTimeout(shots ? 2500 : 0); }]]),
    ['ab-start', 390, 664, O, async (page, err) => {
      if ((await phase(page)) !== 'offen') err('nach der Startzeit noch nicht offen');
      if (await page.isVisible('#start')) err('Startknopf am Handy sichtbar, dort läuft das Spiel nicht');
      if (!/Laptop/.test(await page.textContent('#text'))) err('kein Hinweis auf den Laptop');
    }],
    ['laptop-ab-start', 1440, 900, O, async (page, err) => { if (!(await page.isVisible('#start'))) err('Startknopf am Laptop fehlt'); }],
    ['uebergang', 390, 664, um(-2), async (page, err) => { await page.waitForFunction(() => document.body.dataset.phase === 'offen', null, { timeout: 6000 }).catch(() => err('Countdown läuft nicht von selbst ab')); }],
    ['spiel-link', 390, 664, '', async (page, err) => { if (!page.url().endsWith('post.html')) err('Handy landet mit dem Spiel-Link nicht auf post.html'); }],
    ['spiel-link-laptop', 1440, 900, '', async (page, err) => { if (page.url().endsWith('post.html')) err('Laptop wird vom Spiel weggeleitet'); }],
  ];
  for (let i = 0; i < faelle.length; i += 4) await Promise.all(faelle.slice(i, i + 4).map((f) => fall(...f)));
  R.info(`${faelle.length} Fälle: Brief, Countdown, Alarm, ab Spielstart, Weiterleitung vom Spiel`);
}
