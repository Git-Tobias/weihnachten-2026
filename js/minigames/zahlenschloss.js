// Zahlenschloss (Station m3, Wohnmobil): Ziffernräder drehen, Code aus Hinweis-Zetteln ableiten.
// Daten kommen aus js/data/puzzles.js (game: 'zahlenschloss'):
//   code: '724', rule: 'Keine Ziffer kommt doppelt vor.',
//   clues: [{ note: 'zettel1', guess: '127', text: '…' }]  (note = Notizbuch-Eintrag, der den Zettel freischaltet)
//   hints: [3 Tipps], solution
import { el, wait } from '../ui.js';
import { emit, state } from '../state.js';
import { frame, hints, shake } from './shared.js';

export function start(host, p) {
  return new Promise((resolve) => {
    const { card, body, foot } = frame(host, { title: p.title, who: p.who, onCancel: () => resolve(false) });
    card.classList.add('mg-wide');
    const intro = el('<p class="mg-intro"></p>');
    intro.textContent = p.intro || '';
    body.append(intro);

    const clues = el('<div class="zs-clues"></div>');
    p.clues.forEach((c, i) => {
      const found = !c.note || state.notes.includes(c.note);
      const z = el(`<div class="zs-note${found ? '' : ' missing'}" style="--tilt:${[-3, 2, -1.5, 3][i % 4]}deg">
        <div class="zs-guess">${found ? [...c.guess].map((d) => `<span>${d}</span>`).join('') : '<span>?</span><span>?</span><span>?</span>'}</div>
        <p></p></div>`);
      z.querySelector('p').textContent = found ? c.text : 'Dieser Zettel fehlt noch. Sucht im Dorf!';
      clues.append(z);
    });
    if (p.rule) {
      const r = el('<div class="zs-note zs-rule" style="--tilt:1deg"><p></p></div>');
      r.querySelector('p').textContent = p.rule;
      clues.append(r);
    }

    const n = p.code.length;
    const digits = Array(n).fill(0);
    const lock = el(`<div class="zs-lock"><div class="zs-shackle"></div><div class="zs-body">
      <div class="zs-wheels">${digits.map((_, i) => `<div class="zs-wheel" data-w="${i}">
        <button class="zs-up" aria-label="hoch">▲</button><div class="zs-digit">0</div><button class="zs-down" aria-label="runter">▼</button></div>`).join('')}</div>
      <button class="btn zs-open">Öffnen</button></div></div>`);
    const feedback = el('<p class="mg-feedback"></p>');
    const row = el('<div class="zs-row"></div>');
    row.append(clues, lock);
    body.append(row, feedback);

    const show = () => lock.querySelectorAll('.zs-digit').forEach((d, i) => { d.textContent = digits[i]; });
    let cursor = 0, done = false;
    const spin = (i, dir) => {
      if (done) return;
      digits[i] = (digits[i] + dir + 10) % 10;
      emit('sfx', 'type');
      const d = lock.querySelectorAll('.zs-digit')[i];
      d.classList.remove('roll-up', 'roll-down'); void d.offsetWidth; d.classList.add(dir > 0 ? 'roll-up' : 'roll-down');
      show();
    };
    lock.addEventListener('click', (e) => {
      const w = e.target.closest('.zs-wheel');
      if (e.target.closest('.zs-up')) spin(+w.dataset.w, 1);
      else if (e.target.closest('.zs-down')) spin(+w.dataset.w, -1);
    });
    lock.addEventListener('wheel', (e) => {
      const w = e.target.closest('.zs-wheel');
      if (w) { e.preventDefault(); spin(+w.dataset.w, e.deltaY < 0 ? 1 : -1); }
    }, { passive: false });

    const wrong = ['Klack. Bleibt zu.', 'Das Schloss rührt sich nicht.', 'Nope. Vielleicht hilft ein Tipp?'];
    let tries = 0;
    const tryOpen = async () => {
      if (done) return;
      if (digits.join('') === p.code) {
        done = true;
        lock.classList.add('open');
        card.classList.add('solved');
        emit('sfx', 'unlock');
        feedback.className = 'mg-feedback ok';
        feedback.textContent = p.success || 'Klick! Das Schloss springt auf.';
        await wait(1500);
        resolve(true);
      } else {
        emit('sfx', 'nope');
        shake(lock);
        feedback.className = 'mg-feedback bad';
        feedback.textContent = wrong[tries++ % wrong.length];
      }
    };
    lock.querySelector('.zs-open').onclick = tryOpen;

    // Tastatur: Ziffern tippen füllt die Räder von links, Enter öffnet
    const onKey = (e) => {
      if (!document.body.contains(card)) { window.removeEventListener('keydown', onKey); return; }
      if (done) return;
      if (/^\d$/.test(e.key)) { digits[cursor] = +e.key; cursor = (cursor + 1) % n; emit('sfx', 'type'); show(); }
      if (e.key === 'Enter') { e.preventDefault(); tryOpen(); }
    };
    window.addEventListener('keydown', onKey);

    hints(foot, p.hints || [], p.solution || '', () => {
      const go = el('<button class="btn">Mit Lösung öffnen</button>');
      go.onclick = () => { [...p.code].forEach((d, i) => { digits[i] = +d; }); show(); tryOpen(); };
      foot.append(go);
    });
  });
}
