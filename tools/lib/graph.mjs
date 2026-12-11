// Spielt die Story ohne Browser durch: Welche Zustände, Geschenke und Dialoge sind vom Start aus erreichbar?
// Nutzt check()/apply() aus js/state.js und bildet die Abläufe aus dialog.js und engine.js nach.
// Annahmen: Minispiele können gewonnen oder abgebrochen werden; Nebenfiguren-Zähler werden ignoriert.
const MAX_STATES = 50000;
const START_DIALOG = 'intro'; // main.js spielt ihn nach dem Intro automatisch

export function checkGraph(g, R) {
  const { state, check, apply, on, defaultState } = g.stateMod;
  let queue = [];
  on('station', (id) => queue.push(id));
  const played = new Set();
  const stuck = new Map();

  const load = (s) => {
    state.flags = { ...s.flags }; state.notes = [...s.notes]; state.gifts = { ...s.gifts };
    state.unlocked = [...s.unlocked]; state.chapter = s.chapter;
  };
  const snap = () => ({ flags: { ...state.flags }, notes: [...state.notes], gifts: { ...state.gifts }, unlocked: [...state.unlocked], chapter: state.chapter });
  const key = (s) => [Object.keys(s.flags).sort(), [...s.notes].sort(), Object.keys(s.gifts).sort(), [...s.unlocked].sort(), s.chapter].map(String).join('|');
  const act = (s, list, q) => { load(s); (list || []).forEach((a) => (a.startsWith('station:') ? q.push(a.slice(8)) : apply(a))); return snap(); };
  const jump = (lines, label) => { const k = lines.findIndex((l) => l.label === label); return k >= 0 ? k : lines.length; };

  /** Ergebnis-Zustände eines Dialogs (jede Antwort-Kombination), inkl. danach gestarteter Stationen. */
  function dialog(id, s) {
    if (!id) return [{ s, picks: [] }];
    played.add(id);
    const lines = g.dialogs[id];
    if (!lines) return [{ s, picks: [] }];
    const out = [];
    const walk = (i, s, q, picks, guard) => {
      while (i < lines.length && guard++ < 500) {
        const l = lines[i];
        load(s);
        if (l.if && !l.text && l.goto) { i = check(l.if) ? jump(lines, l.goto) : i + 1; continue; }
        if (l.end) break;
        s = act(s, l.do, q);
        if (l.text && l.choices) {
          const vis = l.choices.filter((c) => check(c.if));
          if (!vis.length) { stuck.set(`${id}:${i + 1}`, s); return; }
          vis.forEach((c) => { const q2 = [...q]; walk(c.goto ? jump(lines, c.goto) : i + 1, act(s, c.do, q2), q2, vis.length > 1 ? [...picks, c.text] : picks, guard); });
          return;
        }
        i = l.goto ? jump(lines, l.goto) : i + 1;
      }
      out.push({ s, q, picks });
    };
    walk(0, s, [], [], 0);
    return out.flatMap(({ s: s2, q, picks }) => q.reduce((acc, st) => acc.flatMap((x) => station(st, x.s, x.picks)), [{ s: s2, picks }]));
  }

  /** Station: Dialog davor → gewonnen (Geschenk, done, Dialog danach) oder abgebrochen. */
  function station(id, s, picks0 = [], depth = 0) {
    const st = g.stations[id];
    if (!st || depth > 10) return [{ s, picks: picks0 }];
    return dialog(st.before, s).flatMap(({ s: b, picks: pb }) => {
      const picks = [...picks0, ...pb];
      load(b);
      queue = [];
      if (st.gift) apply(`gift:${st.gift}`); // Zwischen-Rätsel haben kein Geschenk
      (st.done || []).forEach(apply);
      const q = queue; queue = [];
      const won = dialog(st.after, snap()).flatMap((x) => q.reduce((acc, n) => acc.flatMap((y) => station(n, y.s, y.picks, depth + 1)),
        [{ s: x.s, picks: [...picks, `${id} gewonnen`, ...x.picks] }]));
      return [{ s: b, picks: [...picks, `${id} abgebrochen`] }, ...won];
    });
  }

  /** Mögliche Klicks in einem Zustand: sichtbare Hotspots in freigeschalteten Orten. */
  function moves(s) {
    load(s);
    const res = [];
    for (const [id, locs] of Object.entries(g.placedAt)) {
      const h = g.hotspots[id];
      if (!h || !locs.some((l) => s.unlocked.includes(l)) || !check(h.show)) continue;
      const d = (h.talk || []).find((t) => check(t.if))?.dialog;
      (d ? [d] : h.cycle || []).forEach((x) => res.push({ hs: id, dialog: x }));
    }
    return res;
  }
  const attention = (s) => { load(s); return Object.entries(g.placedAt).some(([id, locs]) => { const h = g.hotspots[id]; return h?.attention && locs.some((l) => s.unlocked.includes(l)) && check(h.show) && check(h.attention); }); };

  // Breitensuche über alle Zustände
  const start = { ...defaultState(), started: true };
  const nodes = new Map(); // key → { s, parent, via, next:Set }
  const todo = [];
  const add = (s, parent, via) => {
    const k = key(s);
    if (!nodes.has(k)) { nodes.set(k, { s, parent, via, next: new Set() }); todo.push(k); }
    if (parent) nodes.get(parent).next.add(k);
  };
  const labels = Object.values(g.hotspots).map((h) => h.label);
  const name = (id) => { const l = g.hotspots[id].label || id; return labels.filter((x) => x === l).length > 1 ? `${l} [${id}]` : l; };
  const via = (n, picks) => (picks.length ? `${n} („${picks.join('“, „')}“)` : n);
  dialog(START_DIALOG, start).forEach(({ s, picks }) => add(s, null, via('Spielstart', picks)));
  while (todo.length && nodes.size < MAX_STATES) {
    const k = todo.shift();
    for (const m of moves(nodes.get(k).s)) dialog(m.dialog, nodes.get(k).s).forEach(({ s, picks }) => add(s, k, via(name(m.hs), picks)));
  }
  if (nodes.size >= MAX_STATES) R.warn(null, `mehr als ${MAX_STATES} Zustände, Suche abgebrochen`);

  const path = (k) => { const p = []; for (let n = nodes.get(k); n; n = nodes.get(n.parent)) p.unshift(n.via); return p.join(' → '); };
  const all = [...nodes.values()];
  const gifts = new Set(all.flatMap((n) => Object.keys(n.s.gifts)));
  const maxChapter = Math.max(...all.map((n) => n.s.chapter));
  R.info(`${nodes.size} Zustände, ${gifts.size}/${g.gifts.length} Geschenke, bis Kapitel ${maxChapter}`);

  for (const [id, st] of Object.entries(g.stations)) {
    if (st.gift && st.game !== 'test' && !gifts.has(st.gift)) R.err(g.fileOf('stations', id), `Geschenk ${st.gift} (Station ${id}) ist im Spiel nicht erreichbar`);
  }
  const lastChapter = Math.max(...g.chapters.map((c) => c.id));
  const placeholders = Object.values(g.stations).some((s) => s.game === 'test');
  if (maxChapter < lastChapter) (placeholders ? R.warn : R.err)('js/data/story.js', `Finale (Kapitel ${lastChapter}) noch nicht erreichbar, Story endet bei Kapitel ${maxChapter}`);
  for (const [where] of stuck) R.err(g.fileOf('dialogs', where.split(':')[0]), `Dialog ${where.replace(':', ', Zeile ')}: keine Antwort wählbar – Dialog hängt`);
  const notPlayed = Object.keys(g.dialogs).filter((d) => !played.has(d));
  if (notPlayed.length) R.warn(null, `${notPlayed.length} Dialoge kommen im Spiel nie dran: ${notPlayed.slice(0, 8).join(', ')}${notPlayed.length > 8 ? ', …' : ''}`);

  // Sackgassen: Zustände, von denen aus nicht mehr alle erreichbaren Geschenke + das höchste Kapitel zu holen sind
  const done = (s) => s.chapter === maxChapter && [...gifts].every((x) => s.gifts[x]);
  const prev = new Map();
  for (const [k, n] of nodes) n.next.forEach((t) => (prev.get(t) || prev.set(t, []).get(t)).push(k));
  const ok = new Set([...nodes].filter(([, n]) => done(n.s)).map(([k]) => k));
  const stack = [...ok];
  while (stack.length) (prev.get(stack.pop()) || []).forEach((p) => { if (!ok.has(p)) { ok.add(p); stack.push(p); } });
  const dead = [...nodes.keys()].filter((k) => !ok.has(k)).sort((a, b) => path(a).length - path(b).length);
  if (dead.length) R.err(null, `${dead.length} Sackgasse(n), z. B. nach: ${path(dead[0])}`);

  // Spielfluss: Gibt es in jedem unfertigen Zustand ein „!“, das den Weg zeigt?
  const lost = [...nodes.keys()].filter((k) => ok.has(k) && !done(nodes.get(k).s) && !attention(nodes.get(k).s))
    .sort((a, b) => path(a).length - path(b).length);
  if (lost.length) R.warn(null, `${lost.length} Zustände ohne „!“ in der Welt, z. B. nach: ${path(lost[0])}`);
}
