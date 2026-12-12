// Minispiel „Glocken-Simon“ (Station b1, Glockenturm): Die Glocke spielt eine Akkordfolge vor,
// ihr spielt sie auf der Gitarre nach (Klick oder Tasten 1–4). Jede Runde kommt ein Akkord dazu.
// Erleichterung: Nach 3 Fehlversuchen wird die Folge kürzer und langsamer, danach leuchtet der nächste Akkord kurz auf.
// Kein Fehler kostet Fortschritt: Die Glocke spielt dieselbe Folge einfach noch einmal.
// opts: { title, who, target (Länge zum Sieg), first (Startlänge) }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { strum, bell, duck } from '../audio.js';
import { frame, assist, shake } from './shared.js';

// Lagerfeuer-Akkorde (MIDI, tief → hoch) + Glockenton
const CHORDS = [
  { name: 'G', color: '#2fa84f', notes: [43, 47, 50, 55, 59, 67], bell: 67 },
  { name: 'C', color: '#e5484d', notes: [48, 52, 55, 60, 64], bell: 72 },
  { name: 'D', color: '#2f7de1', notes: [50, 57, 62, 66], bell: 74 },
  { name: 'Em', color: '#c9a227', notes: [40, 47, 52, 55, 59, 64], bell: 64 },
];

function sceneSvg() {
  const pads = CHORDS.map((c, i) => `<g class="gs-pad" data-i="${i}" transform="translate(${610 + i * 92} 190)">
      <circle r="36" fill="${c.color}"/><circle class="gs-glow" r="36" fill="#fff"/>
      <text y="11" text-anchor="middle" font-size="${c.name.length > 1 ? 26 : 32}" font-weight="700" fill="#fff">${c.name}</text></g>`).join('');
  const frets = [580, 652, 744, 836, 920].map((x) => `<path d="M${x} 146 v88" stroke="#c9c2d9" stroke-width="5"/>`).join('');
  const strings = [158, 170, 182, 196, 208, 220].map((y, i) => `<path d="M330 ${y} H965" stroke="#f3e6c4" stroke-width="${2.6 - i * 0.25}" opacity=".9"/>`).join('');
  return `<svg class="gs-scene" viewBox="0 0 1000 360">
    <rect x="0" y="0" width="1000" height="360" rx="20" fill="#2a1f4d"/>
    <g opacity=".5" fill="#fff">${[[300, 40], [520, 70], [760, 30], [880, 90], [420, 320], [960, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5"/>`).join('')}</g>
    <path d="M40 360 V120 a95 95 0 0 1 190 0 V360z" fill="#ded3ef"/><path d="M62 360 V126 a73 73 0 0 1 146 0 V360z" fill="#3d3550"/>
    <rect x="70" y="60" width="130" height="10" rx="5" fill="#6b4a36"/>
    <g class="gs-bell"><path d="M135 70 v14" stroke="#6b4a36" stroke-width="6"/>
      <path d="M135 84 C98 84 90 120 90 150 V168 L72 196 H198 L180 168 V150 C180 120 172 84 135 84Z" fill="#f3c95b"/>
      <path d="M104 150 C104 124 112 104 128 98" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
      <circle cx="135" cy="212" r="13" fill="#c9a227"/></g>
    <text class="gs-call" x="135" y="290" text-anchor="middle" font-size="46" font-weight="700" fill="#f7d23c"></text>
    <ellipse cx="350" cy="190" rx="100" ry="128" fill="#c4823f"/><ellipse cx="490" cy="190" rx="82" ry="100" fill="#c4823f"/>
    <ellipse cx="350" cy="190" rx="86" ry="114" fill="#d99a55"/><ellipse cx="490" cy="190" rx="70" ry="88" fill="#d99a55"/>
    <circle cx="470" cy="190" r="40" fill="#5a3a22"/><circle cx="470" cy="190" r="34" fill="#2b1d14"/>
    <rect x="316" y="160" width="22" height="64" rx="6" fill="#6b3f2a"/>
    <path d="M540 146 H930 V234 H540 Z" fill="#6b3f2a"/>
    ${frets}
    <path d="M930 140 L985 126 V254 L930 240 Z" fill="#4a2c1d"/>
    <g fill="#e8e8f0">${[148, 176, 204, 232].map((y) => `<circle cx="958" cy="${y - 4}" r="6"/>`).join('')}</g>
    ${strings}
    ${pads}
  </svg>`;
}

export function start(host, opts = {}) {
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; window.removeEventListener('keydown', onKey); duck(false); resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Glocken-Simon', who: opts.who || 'kloeppel', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'gs');
    const help = assist(3);
    duck(true);

    body.innerHTML = `${sceneSvg()}
      <div class="gs-row">
        <div class="gs-progress"></div>
        <p class="gs-msg"></p>
      </div>
      <div class="gs-buttons">${CHORDS.map((c, i) => `<button class="gs-btn" data-i="${i}" style="--c:${c.color}"><kbd>${i + 1}</kbd> ${c.name}</button>`).join('')}</div>`;
    const $ = (s) => body.querySelector(s);
    const msg = $('.gs-msg'), progress = $('.gs-progress'), call = $('.gs-call'), bellG = $('.gs-bell');
    const pads = [...body.querySelectorAll('.gs-pad')], btns = [...body.querySelectorAll('.gs-btn')];
    const tip = el('<p class="gs-tip">💡 Zu dritt geht’s leichter: Jede Person merkt sich einen Teil der Folge.</p>');
    const again = el('<button class="btn btn-ghost">Nochmal anhören</button>');
    foot.append(tip, again);

    let seq = [], len = 0, pos = 0, listening = false, round = 0;
    const target = () => Math.max(4, (opts.target || 7) - (help.level ? 2 : 0));
    const gap = () => (help.level ? 1050 : 800);

    const drawProgress = () => {
      progress.innerHTML = Array.from({ length: target() }, (_, i) =>
        `<span class="${i < pos ? 'done' : i < len ? 'now' : ''}">🔔</span>`).join('');
    };
    const flash = (i, ms = 380) => {
      const p = pads[i], b = btns[i];
      p.classList.add('lit'); b.classList.add('lit');
      setTimeout(() => { p.classList.remove('lit'); b.classList.remove('lit'); }, ms);
    };

    async function demo() {
      listening = false; pos = 0;
      const me = ++round;
      btns.forEach((b) => (b.disabled = true));
      again.disabled = true;
      msg.textContent = 'Hört gut zu … die Glocke spielt vor.';
      drawProgress();
      await wait(700);
      for (let k = 0; k < len; k++) {
        if (stopped || me !== round) return;
        const c = CHORDS[seq[k]];
        call.textContent = c.name;
        bellG.classList.remove('ring'); void bellG.getBBox(); bellG.classList.add('ring');
        bell(c.bell); strum(c.notes, 0.05);
        flash(seq[k], gap() * 0.6);
        await wait(gap());
      }
      if (stopped || me !== round) return;
      call.textContent = '';
      pos = 0; listening = true;
      btns.forEach((b) => (b.disabled = false));
      again.disabled = false;
      msg.textContent = `Eure Runde: ${len} Akkorde nachspielen.`;
      if (help.fails >= 6) { // zweite Erleichterung: der erste Akkord leuchtet als Starthilfe
        await wait(300);
        if (listening && me === round) flash(seq[0], 600);
      }
    }

    async function play(i) {
      if (!listening || stopped) return;
      strum(CHORDS[i].notes);
      flash(i, 220);
      if (i !== seq[pos]) {
        listening = false;
        btns.forEach((b) => (b.disabled = true));
        help.fail();
        emit('sfx', 'nope');
        shake(card);
        msg.textContent = help.fails === 3 ? 'Schief! Die Glocke macht es euch jetzt leichter: kürzer und langsamer.' : 'Schief! Kein Problem, die Glocke spielt es nochmal.';
        if (len > target()) len = target();
        await wait(1300);
        if (!stopped) demo();
        return;
      }
      pos++;
      drawProgress();
      if (pos < len) return;
      listening = false;
      if (len >= target()) {
        msg.textContent = 'Wunderschön! Die Glocke klingt wieder rein.';
        card.classList.add('solved');
        [0, 1, 2, 3].forEach((k) => setTimeout(() => { flash(k, 300); bell(CHORDS[k].bell); }, k * 180));
        emit('sfx', 'unlock');
        await wait(1800);
        if (!stopped) finish(true);
        return;
      }
      msg.textContent = 'Richtig! Ein Akkord mehr …';
      emit('sfx', 'note');
      await wait(900);
      len++;
      if (!stopped) demo();
    }

    btns.forEach((b) => (b.onclick = () => play(+b.dataset.i)));
    pads.forEach((p) => (p.onclick = () => play(+p.dataset.i)));
    again.onclick = () => { emit('sfx', 'click'); demo(); };
    function onKey(e) {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4) { e.preventDefault(); play(n - 1); }
    }
    window.addEventListener('keydown', onKey);

    // Start: kurze Erklärung, dann Los
    seq = Array.from({ length: 12 }, () => Math.floor(Math.random() * 4));
    len = Math.min(opts.first || 3, target());
    msg.innerHTML = 'Die Glocke spielt Akkorde vor, ihr spielt sie auf der Gitarre nach. <b>Klick</b> oder Tasten <kbd>1</kbd>–<kbd>4</kbd>.';
    btns.forEach((b) => (b.disabled = true));
    again.disabled = true;
    drawProgress();
    const go = el('<button class="btn gs-go">Los geht’s!</button>');
    $('.gs-row').append(go);
    go.onclick = () => { go.remove(); emit('sfx', 'click'); demo(); };
  });
}
