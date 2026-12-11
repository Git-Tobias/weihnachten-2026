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

export function checkPuzzles(g, R) {
  for (const [id, p] of Object.entries(g.puzzles)) {
    const f = 'js/data/puzzles.js';
    if (p.type === 'answer' && p.answers?.some((a) => !String(a).trim())) R.err(f, `Rätsel ${id}: leere erlaubte Antwort`);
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
