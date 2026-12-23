// Minispiel „MyWusch-Rollenrennen“ (Station m2, Tüftlerwerkstatt): ein Dual-1-Back als Radrennen.
// In einem 3×3-Feld leuchtet nacheinander ein Symbol auf. Taste A: „gleicher Platz wie eben“,
// Taste L: „gleiches Symbol wie eben“. Jeder Treffer gibt Schwung, so überholt man Geister-Tilda.
// Erleichterung: Jede Niederlage macht Tilda langsamer und das Tempo ruhiger, ab der 3. gibt es
// nur noch Symbole (Single-1-Back), ab der 4. darf man im Windschatten ins Ziel rollen.
// Die Siegzeit wird als Rekord fürs Finale gemerkt (nicht bei opts.test).
// opts: { title, who, symbols[], steps, rival, showMs, stepMs }
import { el, wait } from '../ui.js';
import { emit, record } from '../state.js';
import { symbolSvg } from '../art/symbols.js';
import { frame, assist, shake, mmss } from './shared.js';

const COLORS = ['#e5484d', '#2f7de1', '#2fa84f', '#c9a227', '#7b5cd6', '#f08a4b'];

/** Folge mit fester Trefferquote, damit jede Runde gleich fair ist */
function schedule(len, share) {
  const flags = Array(len).fill(false);
  const idx = [...Array(len - 1).keys()].map((i) => i + 1).sort(() => Math.random() - 0.5);
  idx.slice(0, Math.round((len - 1) * share)).forEach((i) => { flags[i] = true; });
  return flags;
}
const otherThan = (n, not) => { let v; do v = Math.floor(Math.random() * n); while (v === not); return v; };

function trackSvg() {
  return `<svg class="rr-track" viewBox="0 -24 900 194">
    <path d="M0 170 L0 150 C180 150 260 120 380 100 S620 40 760 34 L900 30 L900 170Z" fill="#cfc6ea"/>
    <path id="rr-road" d="M30 148 C180 146 260 120 380 100 S620 42 760 36 L860 32" fill="none" stroke="#3d3550" stroke-width="10" stroke-linecap="round"/>
    <path d="M30 148 C180 146 260 120 380 100 S620 42 760 36 L860 32" fill="none" stroke="#f4f1ff" stroke-width="2" stroke-dasharray="12 12"/>
    <g transform="translate(866 32)"><path d="M0 0 v-46" stroke="#3d3550" stroke-width="4"/><path d="M0 -46 h30 v20 h-30z" fill="#fff"/>
      <path d="M0 -46 h10 v10 h-10z M20 -46 h10 v10 h-10z M10 -36 h10 v10 h-10z" fill="#2b2b3a"/></g>
    <text x="24" y="34" font-size="20" font-weight="700" fill="#5a4b82">Frostwinkler Alpe · 12 % Steigung</text>
    <g class="rr-rider rr-rival">${bike('#f08a4b', 'Tilda', -86)}</g>
    <g class="rr-rider rr-you">${bike('#2f7de1', 'Ihr')}</g>
  </svg>`;
}
function bike(c, label, ly = -66) {
  // Rennrad mit Fahrer im Sattel (nach rechts, bergauf): Rahmen-Dreieck, Gabel, Lenker; Bein bis zum Pedal, Arm zum Lenker
  return `<g transform="translate(0 -4)">
    <g fill="none" stroke="#2b2b3a" stroke-width="3.5"><circle cx="-17" cy="-11" r="11"/><circle cx="17" cy="-11" r="11"/></g>
    <g fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-17 -11 L0 -8 L-6 -30 Z"/><path d="M-6 -30 L13 -29 L0 -8"/><path d="M13 -29 L17 -11"/></g>
    <path d="M13 -29 l1 -4 h5 q4 0 4 4 q0 3 -3 3" fill="none" stroke="#3d3550" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-11 -32 h9" stroke="#2b2b3a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-6 -34 L5 -24 L2 -8" fill="none" stroke="#3d3550" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-6 -35 L9 -45" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
    <path d="M9 -45 L20 -33" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="15" cy="-51" r="6.5" fill="#f6c9a8"/><path d="M8 -52 a7.5 7 0 0 1 15 0z" fill="${c}"/>
    <circle cx="0" cy="-8" r="2.5" fill="#3d3550"/>
    <text x="0" y="${ly}" text-anchor="middle" font-size="15" font-weight="700" fill="${c}">${label}</text></g>`;
}

export function start(host, opts = {}) {
  const symbols = opts.symbols || ['stern', 'tanne', 'glocke', 'schneeflocke', 'herz', 'kerze'];
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; window.removeEventListener('keydown', onKey); resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'MyWusch: Rennen zur Frostwinkler Alpe', who: opts.who || 'tilda', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'rr');
    const help = assist(1);

    body.innerHTML = `${trackSvg()}
      <div class="rr-main">
        <div class="rr-grid">${Array.from({ length: 9 }, (_, i) => `<div class="rr-cell" data-c="${i}"></div>`).join('')}</div>
        <div class="rr-side">
          <p class="rr-msg"></p>
          <div class="rr-stats"><span class="rr-speed">0 km/h</span><span class="rr-hits"></span></div>
          <div class="rr-buttons">
            <button class="rr-btn rr-btn-pos" data-k="pos"><kbd>A</kbd> Gleicher Platz</button>
            <button class="rr-btn rr-btn-sym" data-k="sym"><kbd>L</kbd> Gleiches Symbol</button>
          </div>
        </div>
      </div>`;
    const $ = (s) => body.querySelector(s);
    const msg = $('.rr-msg'), cells = [...body.querySelectorAll('.rr-cell')];
    const road = $('#rr-road'), roadLen = road.getTotalLength();
    const you = $('.rr-you'), rival = $('.rr-rival');
    const btnPos = $('.rr-btn-pos'), btnSym = $('.rr-btn-sym');

    let pos = { you: 0, rival: 0 }, race = null;
    const place = (g, t, dx = 0) => {
      const pt = road.getPointAtLength(Math.min(1, t) * roadLen);
      g.setAttribute('transform', `translate(${(pt.x + dx).toFixed(1)} ${pt.y.toFixed(1)})`);
    };
    // weiche Bewegung der Fahrer
    const view = { you: 0, rival: 0 };
    (function anim() {
      if (stopped) return;
      view.you += (pos.you - view.you) * 0.12;
      view.rival += (pos.rival - view.rival) * 0.12;
      place(you, view.you);
      place(rival, view.rival, 46 * Math.max(0, 1 - view.rival * 6)); // am Start steht Tilda daneben, nicht dahinter
      requestAnimationFrame(anim);
    })();

    function lobby(text, button) {
      msg.innerHTML = text;
      btnPos.disabled = btnSym.disabled = true;
      const go = el(`<button class="btn rr-go">${button}</button>`);
      $('.rr-side').append(go);
      go.onclick = () => { go.remove(); emit('sfx', 'click'); countdown(); };
    }
    async function countdown() {
      pos = { you: 0, rival: 0 };
      for (const n of ['3', '2', '1']) { msg.innerHTML = `<b class="rr-count">${n}</b>`; emit('sfx', 'type'); await wait(600); if (stopped) return; }
      msg.innerHTML = '<b class="rr-count">Los!</b>';
      emit('sfx', 'note');
      run();
    }

    function settings() {
      const f = help.fails;
      const dual = f < 3;
      const steps = (opts.steps || 26) + 3 * f;                 // so viele Takte braucht Tilda
      const stepMs = (opts.stepMs || 2700) + 250 * Math.min(f, 4);
      const showMs = Math.min(stepMs - 600, (opts.showMs || 1500) + 150 * f);
      const share = 0.3;
      const matches = (steps - 1) * share * (dual ? 2 : 1);
      const base = 0.55 / steps;                                // Grundtempo: allein schafft man 55 %
      const boost = 0.45 / (matches * 0.62);                    // ~62 % der Treffer reichen zum Sieg
      return { dual, steps, stepMs, showMs, base, boost, rivalStep: 1 / steps };
    }

    async function run() {
      const s = settings();
      btnPos.classList.toggle('off', !s.dual);
      btnPos.disabled = !s.dual; btnSym.disabled = false;
      const len = s.steps + 12;
      const mPos = schedule(len, s.dual ? 0.3 : 0), mSym = schedule(len, 0.3);
      let p = Math.floor(Math.random() * 9), y = Math.floor(Math.random() * symbols.length);
      const me = race = { hits: 0, chances: 0, s, t0: performance.now() };
      for (let i = 0; i < len; i++) {
        if (i > 0) {
          p = mPos[i] ? p : otherThan(9, p);
          y = mSym[i] ? y : otherThan(symbols.length, y);
        }
        const step = { i, matchPos: i > 0 && mPos[i], matchSym: i > 0 && mSym[i], pos: false, sym: false };
        race.step = step;
        race.chances += (step.matchPos ? 1 : 0) + (step.matchSym ? 1 : 0);
        const cell = cells[p];
        cell.innerHTML = symbolSvg(symbols[y], COLORS[y % COLORS.length]);
        cell.classList.add('lit');
        if (i === 0) msg.textContent = 'Merken: Wo ist das Symbol, und welches ist es?';
        else msg.textContent = s.dual ? 'Gleicher Platz? → A · Gleiches Symbol? → L' : 'Nur noch Symbole: Gleiches Symbol wie eben? → L';
        await wait(s.showMs);
        if (stopped || me.over) return;
        cell.classList.remove('lit'); cell.innerHTML = '';
        await wait(s.stepMs - s.showMs);
        if (stopped || me.over) return;
        // verpasste Treffer kurz anzeigen (ohne Strafe)
        if ((step.matchPos && !step.pos) || (step.matchSym && !step.sym)) flash(step.matchPos && !step.pos ? btnPos : btnSym, 'miss');
        pos.you += s.base;
        pos.rival += s.rivalStep;
        speed();
        if (pos.you >= 1 || pos.rival >= 1) return end(pos.you >= pos.rival);
      }
    }
    function speed() {
      const r = race;
      $('.rr-speed').textContent = `${Math.round(18 + (r.hits / Math.max(1, r.step.i)) * 40)} km/h`;
      $('.rr-hits').textContent = `Treffer: ${r.hits}`;
    }
    function flash(node, cls) { node.classList.remove('hit', 'bad', 'miss'); void node.offsetWidth; node.classList.add(cls); }

    function press(kind) {
      const st = race?.step;
      if (!st || stopped || st.i === 0) return;
      if (kind === 'pos' && !race.s.dual) return;
      if (st[kind]) return; // pro Takt nur einmal
      st[kind] = true;
      const node = kind === 'pos' ? btnPos : btnSym;
      const match = kind === 'pos' ? st.matchPos : st.matchSym;
      if (match) {
        race.hits++;
        pos.you += race.s.boost;
        flash(node, 'hit');
        emit('sfx', 'note');
      } else {
        pos.you = Math.max(0, pos.you - race.s.boost * 0.35);
        flash(node, 'bad');
        emit('sfx', 'nope');
      }
      speed();
      if (pos.you >= 1) end(true);
    }

    async function end(won) {
      if (race.over) return;
      race.over = true;
      const r = race;
      race = { ...r, step: null };
      cells.forEach((c) => { c.classList.remove('lit'); c.innerHTML = ''; });
      btnPos.disabled = btnSym.disabled = true;
      if (won) {
        const ms = performance.now() - r.t0;
        if (!opts.test) record('rennen', ms, { lower: true });
        pos.you = 1;
        emit('sfx', 'unlock');
        card.classList.add('solved');
        msg.innerHTML = `<b>Gipfel! Ihr habt Geister-Tilda abgehängt.</b><br>${r.hits} Treffer, Zeit ${mmss(ms)} min.`;
        await wait(2200);
        return finish(true);
      }
      help.fail();
      shake(card);
      emit('sfx', 'nope');
      const f = help.fails;
      const easier = f < 3 ? 'Tilda fährt jetzt etwas gemütlicher, und die Symbole bleiben länger stehen.'
        : 'Ab jetzt zählen nur noch die Symbole (Taste L). Der Platz ist egal.';
      lobby(`<b>Tilda war schneller.</b> ${r.hits} von ${r.chances} Treffern.<br>${easier}`, 'Nochmal!');
      if (f >= 4 && !foot.querySelector('.rr-skip')) {
        const skip = el('<button class="btn btn-ghost rr-skip">Im Windschatten ins Ziel rollen</button>');
        skip.onclick = () => { emit('sfx', 'click'); finish(true); };
        foot.append(skip);
      }
    }

    function onKey(e) {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') { e.preventDefault(); press('pos'); }
      if (k === 'l' || k === 'arrowright') { e.preventDefault(); press('sym'); }
    }
    window.addEventListener('keydown', onKey);
    btnPos.onclick = () => press('pos');
    btnSym.onclick = () => press('sym');

    foot.append(el(`<p class="rr-tip">💡 Zu zweit geht’s leichter: Eine Person achtet nur auf den <b>Platz</b> (A), die andere nur auf das <b>Symbol</b> (L).</p>`));
    lobby(`So geht’s: Nacheinander leuchtet ein Symbol auf. Drückt <kbd>A</kbd>, wenn es am <b>gleichen Platz</b> wie eben erscheint,
      und <kbd>L</kbd>, wenn es das <b>gleiche Symbol</b> wie eben ist. Manchmal stimmt beides. Jeder Treffer gibt Schwung!`, 'Losfahren');
  });
}
