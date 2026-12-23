// Minispiel „Von Hütte zu Hütte“ (Station k1_brett, Klapptisch in Henks Kastenwagen): Brettspiel-Rätsel.
// Alle Wanderkarten je einmal ausspielen und mit der letzten genau auf der Hütte landen. Seilbahnen bringen nach vorn,
// Bäche spülen zurück, Weingläser darf man nicht treffen. Züge lassen sich beliebig zurücknehmen.
// Erleichterung: Nach 3 Fehlversuchen steckt Henk die erste richtige Karte fest, nach 6 die zweite.
// opts: { title, who, intro, goal, cards[], jumps: { von: nach }, glasses[], rival, order[], hints[], solution }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { frame, hints, assist, shake } from './shared.js';

// Drei Reihen in Schlangenlinie: 0–8 unten nach rechts, 9–16 zurück, 17–24 oben nach rechts bis zur Hütte
const PER_ROW = 8, DX = 96, X0 = 66, ROWS = [352, 218, 84];
export function fieldPos(n) {
  if (n <= PER_ROW) return { x: X0 + n * DX, y: ROWS[0] };
  if (n <= 2 * PER_ROW) return { x: X0 + (2 * PER_ROW + 1 - n) * DX, y: ROWS[1] };
  return { x: X0 + (n - 2 * PER_ROW) * DX, y: ROWS[2] };
}

const meeple = (c) => `<ellipse cy="1" rx="13" ry="4" fill="#000" opacity=".2"/>
  <path d="M-13 0 Q-13 -14 -5 -20 Q-16 -21 -14 -27 Q-8 -30 -5 -27 A8 8 0 1 1 5 -27 Q8 -30 14 -27 Q16 -21 5 -20 Q13 -14 13 0 Z" fill="${c}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`;

const glass = `<g transform="translate(0 6)"><path d="M0 0 v-15 M-8 1 h16" stroke="#9a9aa8" stroke-width="3" stroke-linecap="round"/>
  <path d="M-10 -34 Q-11 -14 0 -14 Q11 -14 10 -34 Z" fill="#fff" fill-opacity=".75" stroke="#9a9aa8" stroke-width="2"/>
  <path d="M-10 -27 Q-9 -15.5 0 -15.5 Q9 -15.5 10 -27 Z" fill="#a3203c"/></g>`;

function boardSvg({ goal, jumps, glasses, rival }) {
  const P = Array.from({ length: goal + 1 }, (_, i) => fieldPos(i));
  const path = P.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const pine = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L15 -16 H8 L20 4 H-20 L-8 -16 H-15Z" fill="#8fc3ad"/>`;
  const lines = Object.entries(jumps).map(([from, to]) => {
    const a = P[from], b = P[to];
    if (to > from) { // Seilbahn mit Gondel
      const k = a.x === b.x ? .5 : .64, mx = a.x + (b.x - a.x) * k, my = a.y + (b.y - a.y) * k; // Gondeln versetzt, falls sich Seile kreuzen
      return `<path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke="#3d3550" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>
        <g transform="translate(${mx} ${my})"><path d="M0 -4 v10" stroke="#3d3550" stroke-width="3"/><rect x="-15" y="6" width="30" height="22" rx="7" fill="#e5484d"/><rect x="-10" y="10" width="20" height="8" rx="3" fill="#bfe3f7"/></g>`;
    }
    // Bach: geschwungenes blaues Band, in derselben Reihe unten herum
    const d = a.y === b.y ? `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${a.y + 92} ${b.x} ${b.y}`
      : `M${a.x} ${a.y} C${a.x + 44} ${a.y + 44} ${b.x - 44} ${b.y - 44} ${b.x} ${b.y}`;
    return `<path d="${d}" fill="none" stroke="#5ab4e6" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d8f0fb" stroke-width="4" stroke-dasharray="12 12" stroke-linecap="round" class="bs-stream"/>`;
  }).join('');
  const fields = P.map((p, i) => {
    if (i === goal) {
      return `<g transform="translate(${p.x} ${p.y})"><circle r="31" fill="#f7d23c" stroke="#fff" stroke-width="5"/>
        <rect x="-19" y="-8" width="38" height="24" rx="3" fill="#a0663f"/><path d="M-26 -6 L0 -28 L26 -6Z" fill="#8a2238" stroke="#8a2238" stroke-width="4" stroke-linejoin="round"/><path d="M-22 -11 L0 -29 L22 -11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="-5" y="1" width="10" height="15" rx="2" fill="#ffd66b"/><text y="48" text-anchor="middle" font-size="17" font-weight="700" fill="#5b4790">Hütte ${goal}</text></g>`;
    }
    if (i === 0) {
      return `<g transform="translate(${p.x} ${p.y})"><circle r="27" fill="#fff" stroke="#5b4790" stroke-width="4"/>
        <rect x="-19" y="-13" width="38" height="20" rx="5" fill="#eef0f7" stroke="#9a9aa8" stroke-width="1.5"/><rect x="-19" y="-3" width="38" height="4" fill="#2f7de1"/><rect x="5" y="-10" width="10" height="6" rx="1.5" fill="#5ad1ff"/>
        <circle cx="-10" cy="8" r="5" fill="#2b2b3a"/><circle cx="10" cy="8" r="5" fill="#2b2b3a"/><text y="46" text-anchor="middle" font-size="17" font-weight="700" fill="#5b4790">Start</text></g>`;
    }
    const j = jumps[i], up = j > i, wet = glasses.includes(i);
    const fill = wet ? '#f3d3dc' : j === undefined ? '#fff' : up ? '#ffd9cf' : '#cdeafa';
    const stroke = wet ? '#a3203c' : j === undefined ? '#cbb98f' : up ? '#e5484d' : '#2f8fc9';
    return `<g transform="translate(${p.x} ${p.y})"><circle r="23" fill="${fill}" stroke="${stroke}" stroke-width="4"/>
      ${wet ? `${glass}<text x="0" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#a3203c">${i}</text>` : `<text y="7" text-anchor="middle" font-size="20" font-weight="700" fill="#3d3550">${i}</text>`}</g>`;
  }).join('');
  return `<svg class="bs-board" viewBox="0 0 900 432">
    <rect width="900" height="432" rx="22" fill="#6b4a36"/><rect x="10" y="10" width="880" height="412" rx="15" fill="#fbf0d8"/>
    <path d="M10 210 L150 120 L250 190 L400 60 L540 180 L660 100 L890 230 V407 a15 15 0 0 1 -15 15 H25 a15 15 0 0 1 -15 -15Z" fill="#efe2c2"/>
    <path d="M400 60 l-34 30 l20 -4 l14 12 l16 -14 l20 8z M150 120 l-24 15 l14 0 l12 9 l12 -10 l14 5z M660 100 l-28 19 l16 0 l12 9 l14 -10 l18 3z" fill="#fff"/>
    ${pine(110, 292, 1)}${pine(330, 300, .9)}${pine(520, 296, 1.1)}${pine(740, 290, 1)}${pine(110, 150, .9)}${pine(580, 176, .8)}
    <path d="${path}" fill="none" stroke="#d9c79a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    ${lines}${fields}
    <g transform="translate(${P[rival].x} ${P[rival].y - 14})">${meeple('#7b5cd6')}</g>
    <g class="bs-me" transform="translate(${P[0].x} ${P[0].y - 14})">${meeple('#f08a4b')}</g>
  </svg>`;
}

export function start(host, opts = {}) {
  const { goal, cards, jumps, glasses, order } = opts;
  return new Promise((resolve) => {
    let stopped = false, busy = false;
    const finish = (ok) => { stopped = true; window.removeEventListener('keydown', onKey); resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Von Hütte zu Hütte', who: opts.who || 'henk', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'bs');
    const help = assist(3);
    body.innerHTML = `<p class="mg-intro">${opts.intro || ''}</p>
      <div class="bs-rules"><span><i style="background:#e5484d"></i>Seilbahn: hinauf</span><span><i style="background:#5ab4e6"></i>Bach: zurück</span><span><i style="background:#a3203c"></i>Weinglas: nicht umkippen!</span></div>
      ${boardSvg(opts)}
      <div class="bs-hand">
        ${cards.map((c) => `<button class="bs-card" data-c="${c}"><b>${c}</b><small>Felder</small></button>`).join('')}
        <div class="bs-tools"><button class="btn btn-ghost bs-undo">Zug zurück</button><button class="btn btn-ghost bs-reset">Von vorn</button></div>
      </div>
      <p class="mg-feedback bs-msg"></p>`;
    const me = body.querySelector('.bs-me'), msg = body.querySelector('.bs-msg');
    const btn = (c) => body.querySelector(`.bs-card[data-c="${c}"]`);
    let at = 0, over = false;
    const played = [];        // [{ card, from }]
    let pinned = 0;           // so viele Karten der Lösung hat Henk festgesteckt

    const place = (p) => me.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 14).toFixed(1)})`);
    /** Figur in ms Millisekunden bewegen, lift = Hüpfhöhe */
    const glide = (a, b, ms, lift = 0) => new Promise((res) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms));
        place({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * lift });
        if (t < 1 && !stopped) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });

    const say = (text, cls = '') => { msg.textContent = text; msg.className = `mg-feedback bs-msg ${cls}`; };
    const render = () => {
      cards.forEach((c) => {
        const k = played.findIndex((p) => p.card === c), b = btn(c);
        b.classList.toggle('used', k >= 0);
        b.dataset.n = k >= 0 ? `${k + 1}.` : '';
        const pin = order.indexOf(c);
        b.classList.toggle('pinned', pin < pinned);
        b.disabled = busy || over || k >= 0;
      });
      body.querySelector('.bs-undo').disabled = body.querySelector('.bs-reset').disabled = busy || !played.length;
    };
    const back = (n) => { // bis auf n gespielte Karten zurück
      if (busy || !played.length || card.classList.contains('solved')) return;
      emit('sfx', 'click');
      at = played[n].from;
      played.length = n;
      over = false;
      place(fieldPos(at));
      say('');
      render();
    };
    const fail = (text) => {
      over = true;
      help.fail();
      emit('sfx', 'nope');
      shake(card);
      let extra = '';
      if (help.level > pinned && pinned < 2) {
        pinned = Math.min(2, help.level);
        extra = ` Henk erinnert sich: ${pinned === 1 ? `Die erste Karte ist die ${order[0]}` : `Erst die ${order[0]}, dann die ${order[1]}`}.`;
      }
      say(`${text}${extra}`, 'bad');
    };

    async function play(c) {
      if (busy || over || stopped || played.some((p) => p.card === c)) return;
      busy = true;
      played.push({ card: c, from: at });
      say('');
      render();
      const end = Math.min(goal, at + c);
      for (let f = at; f < end; f++) {
        await glide(fieldPos(f), fieldPos(f + 1), 170, 16);
        if (stopped) return;
        emit('sfx', 'type');
      }
      const tooFar = at + c > goal;
      at = end;
      const to = jumps[at];
      if (!tooFar && to !== undefined) {
        say(to > at ? `Seilbahn! Hinauf auf Feld ${to}.` : `Platsch! Der Bach spült euch zurück auf Feld ${to}.`);
        emit('sfx', to > at ? 'whoosh' : 'sputter');
        await wait(250);
        await glide(fieldPos(at), fieldPos(to), 800);
        if (stopped) return;
        at = to;
      }
      busy = false;
      const left = cards.length - played.length;
      if (tooFar) fail('An der Hütte vorbeigewandert. Ihr müsst genau dort landen.');
      else if (glasses.includes(at)) fail('Klirr! Rotwein auf dem Spielbrett. Das zählt als verloren.');
      else if (at === goal && !left) return win();
      else if (at === goal) fail('Zu früh da! Es müssen alle Karten gespielt sein.');
      else if (!left) fail(`Karten alle, aber noch ${goal - at} ${goal - at === 1 ? 'Feld' : 'Felder'} bis zur Hütte.`);
      render();
    }

    async function win() {
      over = true;
      card.classList.add('solved');
      render();
      say('Genau auf der Hütte! Henk hat gewonnen.', 'ok');
      emit('sfx', 'unlock');
      await wait(1900);
      if (!stopped) finish(true);
    }

    cards.forEach((c) => { btn(c).onclick = () => play(c); });
    body.querySelector('.bs-undo').onclick = () => back(played.length - 1);
    body.querySelector('.bs-reset').onclick = () => back(0);
    function onKey(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (cards.includes(+e.key)) play(+e.key);
      if (e.key === 'Backspace') { e.preventDefault(); back(played.length - 1); }
    }
    window.addEventListener('keydown', onKey);

    hints(foot, opts.hints || [], opts.solution || '', () => {
      const go = el('<button class="btn">Lösung ausspielen</button>');
      go.onclick = async () => {
        if (busy || card.classList.contains('solved')) return;
        go.disabled = true;
        if (played.length) back(0);
        for (const c of order) { if (stopped) return; await play(c); await wait(200); }
        go.disabled = false; // nur nötig, falls jemand dazwischengeklickt hat
      };
      foot.append(go);
    });
    render();
  });
}
