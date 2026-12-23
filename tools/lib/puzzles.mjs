// Inhaltliche Prüfung von Rätseln: Ist das Zahlenschloss eindeutig lösbar? Passen Zettel und Notizen zusammen?
// W20-Logik (Minispiel wuerfel): Lassen die Aussagen genau eine Verteilung zu? Ist jede Aussage nötig?
const WORDS = { keine: 0, eine: 1, zwei: 2, drei: 3, alle: 3 };

/** „Eine Ziffer stimmt und steht richtig. Eine weitere stimmt, steht aber falsch.“ → { right, wrong } */
function parseClue(text) {
  let right = 0, wrong = 0, ok = false;
  for (const s of text.split(/[.!]/).map((x) => x.trim().toLowerCase()).filter(Boolean)) {
    const n = WORDS[s.split(/\s+/)[0]];
    if (n === undefined) continue;
    ok = true;
    if (/keine ziffer stimmt/.test(s)) continue;
    if (/richtig/.test(s)) right += n; else if (/falsch/.test(s)) wrong += n;
  }
  return ok ? { right, wrong } : null;
}

const score = (code, guess) => {
  let right = 0, wrong = 0;
  [...guess].forEach((d, i) => { if (code[i] === d) right++; else if (code.includes(d)) wrong++; });
  return { right, wrong };
};

// wie normalize() in js/minigames/shared.js
const norm = (t) => String(t).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const letters = (t) => [...String(t).toUpperCase().replace(/[^A-ZÄÖÜ]/g, '')].sort().join('');

/** Freitext-Rätsel: Lösungstext passt zu den erlaubten Antworten; Buchstabensalat (show = „L E B …“) enthält genau die Buchstaben der Antwort */
function checkAnswerText(id, p, f, R) {
  const okWords = [...(p.answers || []), ...(p.contains || [])].map(norm).filter(Boolean);
  if (p.solution && !okWords.some((a) => norm(p.solution).includes(a))) R.warn(f, `Rätsel ${id}: Lösungstext „${p.solution}“ enthält keine der erlaubten Antworten`);
  if (p.show && /^\s*[A-ZÄÖÜ](\s+[A-ZÄÖÜ])+\s*$/.test(p.show)) {
    const want = letters(p.show);
    if (!(p.answers || []).some((a) => letters(a) === want)) R.err(f, `Rätsel ${id}: Buchstabensalat „${p.show}“ passt zu keiner erlaubten Antwort (Buchstaben zählen)`);
  }
}

export function checkPuzzles(g, R) {
  for (const [id, p] of Object.entries(g.puzzles)) {
    const f = 'js/data/puzzles.js';
    if (p.type === 'answer' && p.answers?.some((a) => !String(a).trim())) R.err(f, `Rätsel ${id}: leere erlaubte Antwort`);
    if (p.type === 'answer') checkAnswerText(id, p, f, R);
    if (p.type === 'choice' && !(p.correct >= 0 && p.correct < (p.options || []).length)) R.err(f, `Rätsel ${id}: correct = ${p.correct} zeigt auf keine Option`);
    if (p.game !== 'zahlenschloss') continue;
    const len = p.code.length;
    const clues = (p.clues || []).map((c) => ({ ...c, want: parseClue(c.text) }));
    clues.forEach((c) => {
      if (!c.want) R.warn(f, `Rätsel ${id}: Zettel „${c.guess}“ – Text nicht auswertbar, bitte selbst prüfen`);
      else { const s = score(p.code, c.guess); if (s.right !== c.want.right || s.wrong !== c.want.wrong) R.err(f, `Rätsel ${id}: Zettel „${c.guess}“ passt nicht zum Code ${p.code} (laut Code: ${s.right} richtig, ${s.wrong} falsch)`); }
      if (c.guess.length !== len) R.err(f, `Rätsel ${id}: Zettel „${c.guess}“ hat nicht ${len} Stellen`);
      const note = g.notes[c.note]?.text || '';
      if (c.note && !note.replace(/\s/g, '').startsWith(c.guess)) R.warn(f, `Rätsel ${id}: Notiz ${c.note} beginnt nicht mit den Ziffern ${c.guess}`);
    });
    if (clues.some((c) => !c.want)) continue;
    const unique = /doppelt/.test(p.rule || '');
    const fits = [];
    for (let n = 0; n < 10 ** len; n++) {
      const code = String(n).padStart(len, '0');
      if (unique && new Set(code).size !== len) continue;
      if (clues.every((c) => { const s = score(code, c.guess); return s.right === c.want.right && s.wrong === c.want.wrong; })) fits.push(code);
    }
    if (fits.length !== 1) R.err(f, `Rätsel ${id}: Hinweise lassen ${fits.length} Codes zu (${fits.slice(0, 5).join(', ')}) – muss genau einer sein`);
    else if (fits[0] !== p.code) R.err(f, `Rätsel ${id}: Hinweise ergeben ${fits[0]}, eingetragen ist ${p.code}`);
  }
}

const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

/** Stationen mit game: 'wuerfel' – jede Zahl genau einmal, die Aussagen (test) müssen genau eine Lösung ergeben. */
export function checkWuerfel(g, R) {
  for (const [id, st] of Object.entries(g.stations)) {
    if (st.game !== 'wuerfel') continue;
    const f = g.fileOf('stations', id);
    const { heroes = [], values = [], clues = [], solution = {} } = st.opts || {};
    if (heroes.length !== values.length) { R.err(f, `Station ${id}: ${heroes.length} Helden, aber ${values.length} Zahlen`); continue; }
    clues.forEach((c) => { if (c.who && !heroes.some((h) => h.id === c.who)) R.err(f, `Station ${id}: Aussage von unbekanntem Helden „${c.who}“`); });
    const tests = clues.filter((c) => typeof c.test === 'function');
    const all = perms(values).map((p) => Object.fromEntries(heroes.map((h, i) => [h.id, p[i]])));
    const fits = (skip) => all.filter((w) => tests.every((c, j) => j === skip || c.test(w)));
    const sols = fits(-1);
    const key = (w) => heroes.map((h) => `${h.id}=${w[h.id]}`).join(' ');
    if (sols.length !== 1) R.err(f, `Station ${id}: Aussagen lassen ${sols.length} Verteilungen zu – muss genau eine sein`);
    else if (key(sols[0]) !== key(solution)) R.err(f, `Station ${id}: Aussagen ergeben ${key(sols[0])}, eingetragen ist ${key(solution)}`);
    tests.forEach((c, j) => { if (fits(j).length === 1) R.warn(f, `Station ${id}: Aussage „${c.text.slice(0, 40)}…“ ist überflüssig`); });
  }
}

/** Wechselgeld: Kasse hat Münzen ab 10 Cent, Teller fasst 14 Stück. Preise/Zahlungen müssen dazu passen. */
export function checkWechselgeld(g, R) {
  const COINS = [1000, 500, 200, 100, 50, 20, 10];
  for (const [id, st] of Object.entries(g.stations)) {
    if (st.game !== 'wechselgeld') continue;
    const f = g.fileOf('stations', id);
    const { items = {}, customers = [] } = st.opts || {};
    Object.entries(items).forEach(([k, it]) => { if (it.price % 10) R.err(f, `Station ${id}: Preis von ${k} (${it.price} Cent) ist mit Münzen ab 10 Cent nicht herauszugeben`); });
    customers.forEach((c, n) => {
      const unknown = Object.keys(c.order || {}).filter((k) => !items[k]);
      if (unknown.length) { R.err(f, `Station ${id}: Kunde ${n + 1} bestellt Unbekanntes (${unknown.join(', ')})`); return; }
      const total = Object.entries(c.order).reduce((s, [k, m]) => s + items[k].price * m, 0);
      const change = (c.pay || []).reduce((a, b) => a + b, 0) - total;
      if (change < 0) R.err(f, `Station ${id}: Kunde ${n + 1} zahlt zu wenig (${total} Cent bestellt)`);
      else if (change % 10) R.err(f, `Station ${id}: Kunde ${n + 1}: Rückgeld ${change} Cent geht mit der Kasse nicht auf`);
      else { let rest = change, k = 0; COINS.forEach((v) => { while (rest >= v) { rest -= v; k++; } }); if (k > 14) R.err(f, `Station ${id}: Kunde ${n + 1}: Rückgeld braucht ${k} Münzen, der Teller fasst 14`); }
    });
  }
}

/** Filmriss: correct zeigt auf eine Option, Optionen je Runde verschieden */
export function checkFilmriss(g, R) {
  for (const [id, st] of Object.entries(g.stations)) {
    if (st.game !== 'filmriss') continue;
    const f = g.fileOf('stations', id);
    (st.opts?.rounds || []).forEach((r, n) => {
      if (!(r.correct >= 0 && r.correct < r.options.length)) R.err(f, `Station ${id}: Runde ${n + 1} – correct zeigt auf keine Option`);
      if (new Set(r.options).size !== r.options.length) R.err(f, `Station ${id}: Runde ${n + 1} – doppelte Antwort`);
    });
  }
}

/** Brettspiel („Von Hütte zu Hütte“): Genau eine Reihenfolge der Karten landet mit der letzten Karte auf dem Ziel. Regeln wie in js/minigames/brettspiel.js */
export function checkBrettspiel(g, R) {
  for (const [id, st] of Object.entries(g.stations)) {
    if (st.game !== 'brettspiel') continue;
    const f = g.fileOf('stations', id);
    const { goal, cards = [], jumps = {}, glasses = [], order = [], rival } = st.opts || {};
    if (new Set(cards).size !== cards.length) R.err(f, `Station ${id}: Karten müssen verschieden sein`);
    for (const [a, b] of Object.entries(jumps)) {
      if (!(+a > 0 && +a < goal && b > 0 && b < goal)) R.err(f, `Station ${id}: Sprung ${a} → ${b} liegt außerhalb des Bretts`);
      if (jumps[b] !== undefined || glasses.includes(b) || glasses.includes(+a)) R.err(f, `Station ${id}: Sprung ${a} → ${b} trifft auf einen weiteren Sprung oder ein Glas`);
    }
    if (!(rival > 0 && rival < goal)) R.err(f, `Station ${id}: rival muss auf dem Brett stehen`);
    const fits = perms(cards).filter((p) => {
      let at = 0;
      return p.every((c, i) => { at += c; at = jumps[at] ?? at; return at <= goal && !glasses.includes(at) && (at === goal) === (i === p.length - 1); });
    });
    if (fits.length !== 1) R.err(f, `Station ${id}: ${fits.length} Reihenfolgen führen ans Ziel – muss genau eine sein`);
    else if (String(fits[0]) !== String(order)) R.err(f, `Station ${id}: Lösung ist ${fits[0]}, eingetragen ist ${order}`);
  }
}
