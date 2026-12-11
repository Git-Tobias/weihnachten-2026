// Inhaltliche Prüfung von Rätseln: Ist das Zahlenschloss eindeutig lösbar? Passen Zettel und Notizen zusammen?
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
