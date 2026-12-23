// Minispiel „Badminton gegen Trainer Udo“ (Station s3, Turnhalle): Reaktionsspiel im Stil von Lumosity.
// Udo schlägt, ihr reagiert: Federball links → ←, rechts → →, goldener Hochball → ↑ (Schmetterball).
// Schneebälle von der Tribüne NICHT schlagen (Go/No-Go). Gespielt wird bis `target` Punkte.
// Jeder Punkt macht Udo schneller. Erleichterung: Je 3 Punkte für Udo wird er langsamer, ab Stufe 2 keine
// Schneebälle mehr, ab Stufe 3 keine Hochbälle. Gewinnt Udo einen Satz, gibt es sofort eine Revanche.
// Die längste Serie (Punkte in Folge) wird als Rekord fürs Finale gemerkt (nicht bei opts.test).
// opts: { title, who, target }
import { el, wait } from '../ui.js';
import { emit, record } from '../state.js';
import { frame, assist } from './shared.js';

const W = 900, H = 470;
const UDO = { x: 450, y: 168 };
const SPOT = { L: { x: 250, y: 400 }, R: { x: 650, y: 400 }, U: { x: 450, y: 372 } };
const KEYS = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'U', w: 'U', W: 'U', ' ': 'U' };

function courtSvg() {
  const elves = [[70, '#e5484d'], [130, '#2f7de1'], [190, '#f7d23c'], [710, '#7b5cd6'], [770, '#36a36a'], [830, '#f08a4b']]
    .map(([x, c]) => `<use href="#elf-head" x="${x - 22}" y="34" width="44" height="44" style="--hat:${c}"/>`).join('');
  return `<svg class="bm-court" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="#efe9fb"/>
    <rect y="0" width="${W}" height="120" fill="#ddd3f3"/>
    <rect x="20" y="70" width="230" height="34" rx="8" fill="#a0663f"/><rect x="650" y="70" width="230" height="34" rx="8" fill="#a0663f"/>
    ${elves}
    <text x="450" y="44" text-anchor="middle" font-size="22" font-weight="700" fill="#5b4790">TSV Frostwinkel · Abteilung Federball</text>
    <path d="M300 128 H600 L860 462 H40Z" fill="#36a36a"/>
    <path d="M300 128 H600 L860 462 H40Z M330 128 L82 462 M570 128 L818 462 M450 128 V462 M275 160 H625 M164 352 H736" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    <g class="bm-udo" transform="translate(${UDO.x} ${UDO.y + 40}) scale(.62)"><use href="#udo" x="-40" y="-175" width="80" height="175"/></g>
    <rect x="238" y="214" width="424" height="40" fill="#fff" fill-opacity=".25"/>
    <path d="M238 214 H662 M238 254 H662" stroke="#fff" stroke-width="4"/>
    <path d="${Array.from({ length: 27 }, (_, i) => `M${238 + i * 16} 214 V254`).join(' ')} M238 224 H662 M238 234 H662 M238 244 H662" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>
    <rect x="232" y="206" width="8" height="120" fill="#3d3550"/><rect x="660" y="206" width="8" height="120" fill="#3d3550"/>
    <ellipse class="bm-shadow" cx="0" cy="0" rx="18" ry="6" fill="#000" opacity="0"/>
    <g class="bm-ball" opacity="0"></g>
    <g class="bm-racket" transform="translate(450 470)">
      <g class="bm-r-rot"><rect x="-5" y="-30" width="10" height="44" rx="4" fill="#2b2b3a"/>
        <ellipse cx="0" cy="-74" rx="32" ry="44" fill="#fff" fill-opacity=".3" stroke="#e5484d" stroke-width="7"/>
        <path d="M-20 -100 V-48 M-8 -112 V-36 M4 -114 V-34 M16 -108 V-40 M-28 -90 H28 M-31 -74 H31 M-28 -58 H28" stroke="#c9cde0" stroke-width="1.6"/></g>
    </g>
    <text class="bm-pop" x="450" y="320" text-anchor="middle" font-size="46" font-weight="700" opacity="0"></text>
  </svg>`;
}

const SHUTTLE = (gold) => `<g>${gold ? '<circle r="34" fill="#f7d23c" opacity=".35"/>' : ''}
  <path d="M-13 -30 L13 -30 L7 2 H-7Z" fill="${gold ? '#ffe27a' : '#fff'}" stroke="${gold ? '#c9a227' : '#9a9aa8'}" stroke-width="2"/>
  <path d="M-5 -30 L-3 2 M5 -30 L3 2 M-10 -18 H10 M-8 -8 H8" stroke="${gold ? '#c9a227' : '#c9cde0'}" stroke-width="1.5"/>
  <circle cy="7" r="9" fill="#e5484d"/><circle cx="-3" cy="4" r="3" fill="#fff" opacity=".5"/></g>`;
const SNOWBALL = '<g><circle r="17" fill="#f4f1ff" stroke="#bfe3f7" stroke-width="3"/><circle cx="-5" cy="-5" r="5" fill="#fff"/><circle cx="6" cy="5" r="3" fill="#d9e9f7"/></g>';

export function start(host, opts = {}) {
  const target = opts.target || 11;
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; window.removeEventListener('keydown', onKey); resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Badminton gegen Trainer Udo', who: opts.who || 'udo', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'bm');
    const help = assist(3);

    body.innerHTML = `<div class="bm-top">
        <div class="bm-score"><span class="bm-you">Ihr <b>0</b></span><span class="bm-sep">:</span><span class="bm-them"><b>0</b> Udo</span></div>
        <div class="bm-info"><span class="bm-streak"></span><span class="bm-speed"></span></div>
      </div>
      ${courtSvg()}
      <div class="bm-controls">
        <button class="rr-btn bm-btn" data-k="L"><kbd>←</kbd> Links</button>
        <button class="rr-btn bm-btn" data-k="U"><kbd>↑</kbd> Schmettern (gold)</button>
        <button class="rr-btn bm-btn" data-k="R">Rechts <kbd>→</kbd></button>
      </div>
      <p class="mg-feedback bm-msg">Federball links: <kbd>←</kbd> · rechts: <kbd>→</kbd> · goldener Hochball: <kbd>↑</kbd> schmettern · Schneebälle: <b>nichts drücken!</b></p>`;
    const svg = body.querySelector('.bm-court');
    const ball = svg.querySelector('.bm-ball'), shadow = svg.querySelector('.bm-shadow');
    const racket = svg.querySelector('.bm-racket'), rrot = svg.querySelector('.bm-r-rot');
    const pop = svg.querySelector('.bm-pop'), udo = svg.querySelector('.bm-udo');
    const msg = body.querySelector('.bm-msg');
    const youEl = body.querySelector('.bm-you b'), themEl = body.querySelector('.bm-them b');
    const streakEl = body.querySelector('.bm-streak'), speedEl = body.querySelector('.bm-speed');
    const go = el('<button class="btn btn-big bm-go">Aufschlag!</button>');
    foot.append(go);

    let you = 0, them = 0, streak = 0, best = 0, sets = 0, flight = null, rallies = 0;

    const speedMs = () => Math.max(720, 1500 - 50 * you) + 220 * help.level;
    const showScore = () => {
      youEl.textContent = you; themEl.textContent = them;
      streakEl.textContent = streak > 1 ? `Serie: ${streak}` : '';
      speedEl.textContent = `Tempo: ${'●'.repeat(Math.min(5, 1 + Math.floor((1500 - speedMs() + 220 * help.level) / 160)))}`;
    };
    const popText = (text, color) => {
      pop.textContent = text;
      pop.setAttribute('fill', color);
      pop.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }, { opacity: 1 }, { opacity: 0, transform: 'translateY(-20px)' }],
        { duration: 1000, easing: 'ease-out' });
    };
    const swing = (k) => {
      const dx = { L: -190, R: 190, U: 0 }[k];
      racket.animate([{ transform: 'translate(450px,470px)' }, { transform: `translate(${450 + dx}px,${k === 'U' ? 430 : 455}px)` }, { transform: 'translate(450px,470px)' }], { duration: 420, easing: 'ease-out' });
      rrot.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${k === 'L' ? -40 : k === 'R' ? 40 : 0}deg) scale(${k === 'U' ? 1.2 : 1})` }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-out' });
    };

    const pickType = () => {
      const r = Math.random();
      const snowOk = help.level < 2 && rallies >= 2;
      const lobOk = help.level < 3 && rallies >= 1;
      if (snowOk && r < 0.17) return 'snow';
      if (lobOk && r < 0.34) return 'lob';
      return 'shuttle';
    };

    const serve = () => {
      if (stopped) return;
      const type = pickType();
      const side = Math.random() < 0.5 ? 'L' : 'R';
      const T = speedMs() * (type === 'lob' ? 1.25 : type === 'snow' ? 0.95 : 1);
      let S, E, C, want;
      if (type === 'snow') {
        S = { x: side === 'L' ? 90 : 810, y: 70 };
        E = { x: side === 'L' ? 330 : 570, y: 430 };
        C = { x: (S.x + E.x) / 2, y: 40 };
        want = null;
      } else if (type === 'lob') {
        S = { x: UDO.x + 10, y: UDO.y - 30 }; E = SPOT.U; C = { x: 450, y: -320 }; want = 'U';
      } else {
        S = { x: UDO.x + 10, y: UDO.y - 30 }; E = SPOT[side]; C = { x: (S.x + E.x) / 2, y: 60 }; want = side;
      }
      ball.innerHTML = type === 'snow' ? SNOWBALL : SHUTTLE(type === 'lob');
      ball.setAttribute('opacity', '1');
      shadow.setAttribute('opacity', type === 'snow' ? '0' : '.18');
      if (type !== 'snow') udo.animate([{ transform: `translate(${UDO.x}px,${UDO.y + 40}px) scale(.62)` }, { transform: `translate(${UDO.x}px,${UDO.y + 32}px) scale(.62) rotate(-6deg)` }, { transform: `translate(${UDO.x}px,${UDO.y + 40}px) scale(.62)` }], { duration: 300 });
      emit('sfx', type === 'snow' ? 'whoosh' : 'click');
      flight = { type, want, S, E, C, T, t0: performance.now(), done: false };
      card.dataset.want = want || 'nichts';   // für den Browser-Test (tools/), im Spiel unsichtbar
      requestAnimationFrame(tick);
    };

    const tick = (now) => {
      const f = flight;
      if (stopped || !f || f.done) return;
      const t = Math.min(1, (now - f.t0) / f.T);
      const u = 1 - t;
      const x = u * u * f.S.x + 2 * u * t * f.C.x + t * t * f.E.x;
      const y = u * u * f.S.y + 2 * u * t * f.C.y + t * t * f.E.y;
      const s = 0.45 + 0.85 * t;
      ball.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)}) rotate(${f.type === 'snow' ? t * 400 : 180 + (f.E.x - f.S.x) * 0.08})`);
      shadow.setAttribute('cx', x.toFixed(1));
      shadow.setAttribute('cy', (f.S.y + 60 + (f.E.y + 30 - f.S.y - 60) * t).toFixed(1));
      shadow.setAttribute('rx', (10 + 16 * t).toFixed(1));
      if (t >= 1) return resolveFlight(null);
      requestAnimationFrame(tick);
    };

    const point = async (forYou, text, color) => {
      if (forYou) { you++; streak++; best = Math.max(best, streak); if (!opts.test) record('serie', best); } else { them++; streak = 0; help.fail(); }
      popText(text, color);
      emit('sfx', forYou ? 'unlock' : 'nope');
      showScore();
      await wait(950);
      if (stopped) return;
      if (you >= target) return victory();
      if (them >= target) {
        sets++;
        msg.innerHTML = `Satz für Udo! „Revanche? Natürlich! Ich nehme ein bisschen Tempo raus.“ Neuer Satz.`;
        you = 0; them = 0; streak = 0;
        help.fail(); help.fail(); help.fail();
        showScore();
        await wait(1600);
      }
      if (!stopped) serve();
    };

    const resolveFlight = (key) => {
      const f = flight;
      if (!f || f.done) return;
      f.done = true;
      card.dataset.want = '';
      rallies++;
      if (key) swing(key);
      if (key && key === f.want) {
        // Treffer: Ball fliegt zu Udo zurück
        const from = ball.getAttribute('transform');
        ball.animate([{ transform: from.replace(/translate\(([^ ]+) ([^)]+)\)/, 'translate($1px,$2px)').replace(/rotate\(([^)]+)\)/, 'rotate($1deg)') },
          { transform: `translate(${UDO.x + (Math.random() * 200 - 100)}px,140px) scale(.4)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' })
          .finished.then(() => { ball.getAnimations().forEach((a) => a.cancel()); ball.setAttribute('opacity', '0'); }).catch(() => {});
        shadow.setAttribute('opacity', '0');
        return point(true, f.want === 'U' ? 'SCHMETTERBALL!' : ['Return!', 'Klasse!', 'Sauber!', 'Punkt!'][you % 4], f.want === 'U' ? '#c9a227' : '#2fa84f');
      }
      ball.setAttribute('opacity', key ? '1' : '0');
      shadow.setAttribute('opacity', '0');
      setTimeout(() => ball.setAttribute('opacity', '0'), 300);
      if (f.type === 'snow') {
        return key ? point(false, 'Schneeball erwischt! Brrr.', '#3d4f8f') : point(true, 'Gut ausgewichen!', '#2fa84f');
      }
      if (!key) return point(false, 'Verpasst!', '#e5484d');
      if (f.type === 'lob') return point(false, 'Den hättet ihr schmettern können!', '#e5484d');
      return point(false, key === 'U' ? 'Ins Leere geschmettert!' : 'Falsche Seite!', '#e5484d');
    };

    const input = (k) => {
      if (stopped || !flight || flight.done) return;
      // Erst reagieren, wenn der Ball die Netzkante erreicht hat (kein Raten in der ersten Zehntelsekunde)
      if (performance.now() - flight.t0 < flight.T * 0.12) return;
      resolveFlight(k);
    };
    function onKey(e) {
      const k = KEYS[e.key];
      if (!k) return;
      e.preventDefault();
      if (!go.isConnected && !e.repeat) input(k); // gedrückt halten zählt nicht
    }
    window.addEventListener('keydown', onKey);
    body.querySelectorAll('.bm-btn').forEach((b) => { b.onclick = () => { if (!go.isConnected) input(b.dataset.k); }; });

    const victory = async () => {
      flight = null;
      card.classList.add('solved');
      msg.innerHTML = `<b>Spiel, Satz und Sieg!</b> ${you}:${them}. Udo lässt den Schläger sinken und strahlt. Längste Serie: ${best} Punkte.`;
      popText('SIEG!', '#2fa84f');
      emit('sfx', 'reward');
      await wait(2200);
      if (!stopped) finish(true);
    };

    go.onclick = async () => {
      emit('sfx', 'click');
      go.remove();
      msg.innerHTML = 'Udo schlägt auf … Federball links: <kbd>←</kbd> · rechts: <kbd>→</kbd> · gold: <kbd>↑</kbd> · Schneeball: nichts drücken!';
      await wait(700);
      serve();
    };
    showScore();
  });
}
