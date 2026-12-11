// Minispiel „Kabelsalat“ (Station m1, Rathaus-Server): Kabelstücke drehen, bis Strom vom
// Stromkasten zu allen Geräten fließt. Angeschlossene Kabel leuchten wie eine Lichterkette.
// Klick = im Uhrzeigersinn drehen, Rechtsklick = zurück. Jeder Tipp schraubt Teile richtig fest.
// opts: { cols, rows, title, who, intro, hints[3], solution }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { frame, hints } from './shared.js';

const N = 1, E = 2, S = 4, W = 8;
const DIRS = [[N, 0, -1, S], [E, 1, 0, W], [S, 0, 1, N], [W, -1, 0, E]];
const rotCW = (m, k = 1) => { for (let i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const bits = (m) => [N, E, S, W].filter((d) => m & d).length;

/** Zufälliger Spannbaum (Prim-artig) ab der Quelle → Verbindungs-Masken je Feld */
function makeTree(cols, rows, src) {
  const mask = Array(cols * rows).fill(0);
  const seen = new Set([src]);
  const front = [];
  const addFront = (i) => DIRS.forEach(([d, dx, dy, opp]) => {
    const x = (i % cols) + dx, y = Math.floor(i / cols) + dy;
    if (x >= 0 && y >= 0 && x < cols && y < rows) front.push([i, y * cols + x, d, opp]);
  });
  addFront(src);
  while (seen.size < cols * rows) {
    if (!front.length) return null; // Sackgasse – neuer Versuch
    const k = Math.floor(Math.random() * front.length);
    const [a, b, d, opp] = front.splice(k, 1)[0];
    if (seen.has(b)) continue;
    // keine Kreuzungen mit 4 Anschlüssen – die sind zu eindeutig/langweilig
    if (bits(mask[a]) >= 3) continue;
    mask[a] |= d; mask[b] |= opp; seen.add(b); addFront(b);
  }
  return mask;
}

function goodTree(cols, rows, src) {
  for (let t = 0; t < 400; t++) {
    const m = makeTree(cols, rows, src);
    if (!m) continue;
    const leaves = m.map((v, i) => i).filter((i) => i !== src && bits(m[i]) === 1);
    const right = leaves.filter((i) => i % cols === cols - 1);
    if (leaves.length >= 5 && leaves.length <= 8 && right.length) return { mask: m, leaves, server: right[0] };
  }
  throw new Error('Kein passendes Kabelnetz gefunden');
}

const DEVICES = ['bildschirm', 'drucker', 'router', 'lampe', 'bildschirm', 'lampe', 'drucker'];
function deviceSvg(kind) {
  switch (kind) {
    case 'quelle': return `<rect x="26" y="24" width="48" height="52" rx="8" class="kb-dev-box"/><path d="M53 32 l-12 20 h10 l-4 16 l14 -22 h-10z" class="kb-bolt"/>`;
    case 'server': return `<rect x="24" y="18" width="52" height="64" rx="7" class="kb-dev-box"/>
      <rect x="30" y="26" width="40" height="10" rx="3" class="kb-dev-slot"/><rect x="30" y="44" width="40" height="10" rx="3" class="kb-dev-slot"/><rect x="30" y="62" width="40" height="10" rx="3" class="kb-dev-slot"/>
      <circle cx="64" cy="31" r="3" class="kb-led"/><circle cx="64" cy="49" r="3" class="kb-led"/><circle cx="64" cy="67" r="3" class="kb-led"/>`;
    case 'bildschirm': return `<rect x="22" y="26" width="56" height="40" rx="6" class="kb-dev-box"/><rect x="28" y="32" width="44" height="28" rx="3" class="kb-screen"/><path d="M42 66 h16 l4 10 h-24z" class="kb-dev-box"/>`;
    case 'drucker': return `<rect x="34" y="22" width="32" height="18" rx="2" class="kb-paper"/><rect x="22" y="36" width="56" height="30" rx="7" class="kb-dev-box"/><rect x="34" y="58" width="32" height="18" rx="2" class="kb-paper"/><circle cx="68" cy="46" r="3" class="kb-led"/>`;
    case 'router': return `<path d="M36 40 l-6 -16 M64 40 l6 -16" class="kb-antenna"/><rect x="22" y="40" width="56" height="26" rx="8" class="kb-dev-box"/><circle cx="36" cy="53" r="3" class="kb-led"/><circle cx="48" cy="53" r="3" class="kb-led"/><circle cx="60" cy="53" r="3" class="kb-led"/>`;
    default: return `<circle cx="50" cy="50" r="20" class="kb-dev-box"/><path d="M50 28 l5 13 h14 l-11 9 l4 14 l-12 -8 l-12 8 l4 -14 l-11 -9 h14z" class="kb-star"/>`;
  }
}

function cableSvg(m) {
  const ends = { [N]: 'M50 50 V0', [E]: 'M50 50 H100', [S]: 'M50 50 V100', [W]: 'M50 50 H0' };
  let d = '', bulbs = '';
  [N, E, S, W].forEach((dir) => {
    if (!(m & dir)) return;
    d += ends[dir] + ' ';
    const [bx, by] = { [N]: [50, 20], [E]: [80, 50], [S]: [50, 80], [W]: [20, 50] }[dir];
    bulbs += `<circle cx="${bx}" cy="${by}" r="6" class="kb-bulb"/>`;
  });
  return `<rect width="100" height="100" fill="transparent"/><path d="${d}" class="kb-wire"/><circle cx="50" cy="50" r="9" class="kb-knot"/>${bulbs}`;
}

export function start(host, opts = {}) {
  const cols = opts.cols || 6, rows = opts.rows || 4;
  const src = Math.floor(rows / 2) * cols;
  return new Promise((resolve) => {
    const { card, body, foot } = frame(host, { title: opts.title || 'Kabelsalat im Serverraum', who: opts.who || 'buergermeister', onCancel: () => resolve(false) });
    card.classList.add('mg-wide');
    body.append(el(`<p class="mg-intro"></p>`));
    body.querySelector('.mg-intro').textContent = opts.intro
      || 'Dreht die Kabelstücke (Klick), bis vom Stromkasten links alle Geräte leuchten. Rechtsklick dreht zurück.';

    const { mask: solution, leaves, server } = goodTree(cols, rows, src);
    const kinds = {};
    kinds[src] = 'quelle'; kinds[server] = 'server';
    leaves.filter((i) => i !== server).forEach((i, k) => { kinds[i] = DEVICES[k % DEVICES.length]; });

    const turns = solution.map(() => Math.floor(Math.random() * 4)); // aktuelle Drehung (0–3)
    const angle = turns.map((t) => t * 90); // fortlaufender Winkel für weiche Animation
    const locked = solution.map(() => false);
    let moves = 0, done = false;
    const cur = (i) => rotCW(solution[i], turns[i]);

    const S_ = 100;
    const board = el(`<svg class="kb-board" viewBox="-6 -6 ${cols * S_ + 12} ${rows * S_ + 12}"></svg>`);
    let html = `<rect x="-6" y="-6" width="${cols * S_ + 12}" height="${rows * S_ + 12}" rx="22" class="kb-bg"/>`;
    solution.forEach((m, i) => {
      const x = (i % cols) * S_, y = Math.floor(i / cols) * S_;
      html += `<g class="kb-tile${kinds[i] ? ' kb-has-dev' : ''}" data-i="${i}" transform="translate(${x} ${y})">
        <rect x="4" y="4" width="92" height="92" rx="14" class="kb-cell"/>
        <g class="kb-rot" style="transform:rotate(${angle[i]}deg)">${cableSvg(m)}</g>
        ${kinds[i] ? `<g class="kb-dev kb-${kinds[i]}">${deviceSvg(kinds[i])}</g>` : ''}
        <g class="kb-lock"><circle cx="86" cy="14" r="9"/><path d="M82 14 l3 3 l6 -6"/></g></g>`;
    });
    board.innerHTML = html;
    const status = el('<p class="mg-feedback kb-status"></p>');
    body.append(board, status);

    function powered() {
      const on = new Set([src]);
      const q = [src];
      while (q.length) {
        const i = q.shift();
        const m = cur(i);
        DIRS.forEach(([d, dx, dy, opp]) => {
          if (!(m & d)) return;
          const x = (i % cols) + dx, y = Math.floor(i / cols) + dy;
          if (x < 0 || y < 0 || x >= cols || y >= rows) return;
          const j = y * cols + x;
          if (!on.has(j) && cur(j) & opp) { on.add(j); q.push(j); }
        });
      }
      return on;
    }
    function solved(on) {
      if (on.size !== solution.length) return false;
      return solution.every((_, i) => DIRS.every(([d, dx, dy, opp]) => {
        if (!(cur(i) & d)) return true;
        const x = (i % cols) + dx, y = Math.floor(i / cols) + dy;
        return x >= 0 && y >= 0 && x < cols && y < rows && !!(cur(y * cols + x) & opp);
      }));
    }
    function update() {
      const on = powered();
      board.querySelectorAll('.kb-tile').forEach((g) => {
        const i = +g.dataset.i;
        g.classList.toggle('on', on.has(i));
        g.classList.toggle('locked', locked[i]);
        g.querySelector('.kb-rot').style.transform = `rotate(${angle[i]}deg)`;
      });
      const devs = Object.keys(kinds).length - 1;
      const lit = Object.keys(kinds).filter((i) => +i !== src && on.has(+i)).length;
      status.className = 'mg-feedback kb-status';
      status.textContent = `${lit} von ${devs} Geräten am Netz · ${moves} Drehungen`;
      if (!done && solved(on)) win();
    }
    async function win() {
      done = true;
      card.classList.add('solved');
      board.classList.add('kb-done');
      emit('sfx', 'unlock');
      status.className = 'mg-feedback ok';
      status.textContent = 'Alle Geräte am Netz! Der Server fährt hoch …';
      await wait(1800);
      resolve(true);
    }
    // Ausgangslage darf nicht schon gelöst sein
    while (solved(powered())) turns[0] = (turns[0] + 1) % 4, angle[0] += 90;

    const turn = (i, dir) => {
      if (done || locked[i]) { if (locked[i]) emit('sfx', 'nope'); return; }
      turns[i] = (turns[i] + dir + 4) % 4;
      angle[i] += dir * 90;
      moves++;
      emit('sfx', 'click');
      update();
    };
    board.addEventListener('click', (e) => { const t = e.target.closest('.kb-tile'); if (t) turn(+t.dataset.i, 1); });
    board.addEventListener('contextmenu', (e) => { e.preventDefault(); const t = e.target.closest('.kb-tile'); if (t) turn(+t.dataset.i, -1); });

    /** Schraubt einen Anteil der Teile in Lösungsstellung fest (Tipps + Notausgang) */
    const order = solution.map((_, i) => i).sort((a, b) => (kinds[b] ? 1 : 0) - (kinds[a] ? 1 : 0) || Math.random() - 0.5);
    function lockShare(share) {
      const want = Math.ceil(solution.length * share);
      for (const i of order) {
        if (locked.filter(Boolean).length >= want) break;
        if (locked[i]) continue;
        // nächstgelegene richtige Stellung suchen (gerade Stücke haben zwei)
        let best = null;
        for (const delta of [0, 1, -1, 2]) {
          const k = (turns[i] + delta + 4) % 4;
          if (rotCW(solution[i], k) === solution[i]) { best = delta; break; }
        }
        turns[i] = (turns[i] + best + 4) % 4;
        angle[i] += best * 90;
        locked[i] = true;
      }
      update();
    }

    hints(foot, opts.hints || [], opts.solution || 'Alle Teile richtig gedreht.', () => {
      lockShare(1);
    }, (n) => lockShare([0.25, 0.5, 0.75][n - 1] || 0.75));
    update();
  });
}
