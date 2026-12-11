// Minispiel „Plätzchen-Memory“ (Station b2, Bäckerei): Jedes Plätzchen gehört zu seiner Ausstechform.
// Gleiche Form = Paar, aber ein Teil ist gebacken (braun, mit Zuckerguss), das andere ist die Blech-Form (nur Umriss).
// Erleichterung: Nach je 6 Fehlgriffen gibt es „Kurz spicken“ (alle Karten 1,5 s aufgedeckt).
// opts: { title, who, shapes: [Symbol-Namen aus js/art/symbols.js], cols }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { symbolSvg, symbolNames } from '../art/symbols.js';
import { frame, assist } from './shared.js';

const BACK = `<svg viewBox="0 0 100 100" class="mm-logo"><path transform="rotate(180 50 59)" d="M50 78 c-30 0 -34 -36 -12 -40 c14 -2 16 18 12 30 c-4 -12 -2 -32 12 -30 c22 4 18 40 -12 40z" fill="none" stroke="#c4823f" stroke-width="7" stroke-linejoin="round"/></svg>`;

export function start(host, opts = {}) {
  const shapes = opts.shapes || ['stern', 'herz', 'tanne', 'mond', 'glocke', 'lebkuchen', 'schneeflocke', 'kerze'];
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Plätzchen-Memory', who: opts.who || 'hanne', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'mm');
    const help = assist(6);

    const deck = shapes.flatMap((s) => [{ s, kind: 'cookie' }, { s, kind: 'cutter' }]).sort(() => Math.random() - 0.5);
    body.innerHTML = `<p class="mg-intro">${opts.intro || 'Deckt zwei Karten auf. Ein Paar ist ein Plätzchen und die passende Ausstechform.'}</p>
      <div class="mm-board" style="--cols:${opts.cols || 4}">${deck.map((c, i) => `
        <button class="mm-card" data-i="${i}" aria-label="Karte ${i + 1}"><span class="mm-inner">
          <span class="mm-back">${BACK}</span>
          <span class="mm-front mm-${c.kind}">${c.kind === 'cookie'
            ? `${symbolSvg(c.s, '#d99a55', 'mm-dough')}${symbolSvg(c.s, '#fff', 'mm-icing')}<i class="mm-sprinkle"></i>`
            : symbolSvg(c.s, '#8d93a8', 'mm-cut')}<small>${c.kind === 'cookie' ? symbolNames[c.s] : 'Form'}</small></span>
        </span></button>`).join('')}</div>
      <p class="mg-feedback mm-status"></p>`;
    const cards = [...body.querySelectorAll('.mm-card')];
    const status = body.querySelector('.mm-status');
    const peek = el('<button class="btn btn-ghost">Kurz spicken</button>');
    const counter = el('<span class="mm-pairs"></span>');
    foot.append(counter);

    let open = [], found = 0, lock = false, peeks = 0;
    const update = () => {
      counter.textContent = `Paare: ${found} von ${shapes.length}`;
      if (help.level > peeks && !peek.isConnected) foot.append(peek);
    };
    peek.onclick = async () => {
      if (lock) return;
      peeks++; peek.remove(); lock = true;
      emit('sfx', 'note');
      cards.forEach((c) => c.classList.add('peek'));
      await wait(1500);
      cards.forEach((c) => c.classList.remove('peek'));
      lock = false;
      update();
    };

    cards.forEach((c) => (c.onclick = async () => {
      if (lock || stopped || c.classList.contains('open') || c.classList.contains('done')) return;
      c.classList.add('open');
      emit('sfx', 'type');
      open.push(c);
      if (open.length < 2) return;
      const [a, b] = open.map((x) => deck[+x.dataset.i]);
      const pair = open;
      open = [];
      if (a.s === b.s) {
        found++;
        pair.forEach((x) => x.classList.add('done'));
        emit('sfx', 'unlock');
        status.className = 'mg-feedback mm-status ok';
        status.textContent = `${symbolNames[a.s]}: passt!`;
        update();
        if (found === shapes.length) {
          card.classList.add('solved');
          status.textContent = 'Alle Plätzchen haben ihre Form gefunden!';
          await wait(1200);
          if (!stopped) finish(true);
        }
        return;
      }
      lock = true;
      help.fail();
      status.className = 'mg-feedback mm-status';
      status.textContent = '';
      await wait(950);
      pair.forEach((x) => x.classList.remove('open'));
      lock = false;
      update();
    }));
    update();
  });
}
