// Rätsel-Modul: Freitext ('answer') oder Auswahl ('choice'), mit 3 Tipps und Lösung als Notausgang.
// Daten kommen aus js/data/puzzles.js.
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { frame, hints, normalize, shake } from './shared.js';
import { staffSvg } from '../art/noten.js';
import { playNotes, duck } from '../audio.js';

export function start(host, p) {
  return new Promise((resolve) => {
    const { card, body, foot } = frame(host, { title: p.title, who: p.who, onCancel: () => resolve(false) });
    const intro = el('<p class="mg-intro"></p>');
    intro.textContent = p.intro || '';
    body.append(intro);
    if (p.show) { const s = el('<div class="mg-show"></div>'); s.textContent = p.show; body.append(s); }
    // Noten-Rätsel: Notenzeile anzeigen (staff) · Lied-Rätsel: Melodie abspielen (melody: 'C5:1 D5:1 …')
    if (p.staff) body.append(el(`<div class="mg-staff">${staffSvg(p.staff)}</div>`));
    const tune = p.melody || (p.staff && p.staffPlay ? p.staff.map((n) => `${n}:1`).join(' ') : null);
    if (tune) {
      const b = el(`<button class="btn btn-ghost mg-play">▶ ${p.playLabel || 'Anhören'}</button>`);
      let busy = false;
      b.onclick = () => {
        if (busy) return;
        busy = true; duck(true);
        const sec = playNotes(tune, { bpm: p.bpm || 90, kind: p.sound || 'hum' });
        setTimeout(() => { busy = false; duck(false); }, sec * 1000 + 600);
      };
      body.append(b);
      if (p.melody) setTimeout(() => b.isConnected && b.click(), 600);
    }
    const feedback = el('<p class="mg-feedback"></p>');

    const win = async () => {
      if (card.classList.contains('solved')) return;
      emit('sfx', 'unlock');
      feedback.textContent = 'Richtig!';
      feedback.className = 'mg-feedback ok';
      card.classList.add('solved');
      await wait(900);
      resolve(true);
    };
    const wrong = (msg) => {
      if (card.classList.contains('solved')) return;
      emit('sfx', 'nope');
      feedback.textContent = msg;
      feedback.className = 'mg-feedback bad';
      shake(card);
    };
    const wrongTexts = ['Leider nicht.', 'Hmm, das ist es nicht.', 'Knapp daneben? Vielleicht hilft ein Tipp.'];
    let tries = 0;

    if (p.type === 'choice') {
      const opts = el('<div class="mg-options"></div>');
      p.options.forEach((o, i) => {
        const b = el('<button class="mg-option"></button>');
        b.textContent = o;
        b.onclick = () => (i === p.correct ? win() : (b.disabled = true, wrong(wrongTexts[tries++ % 3])));
        opts.append(b);
      });
      body.append(opts);
    } else {
      const form = el(`<form class="mg-answer"><input type="text" autocomplete="off" spellcheck="false" placeholder="Eure Antwort …"><button class="btn">Prüfen</button></form>`);
      const input = form.querySelector('input');
      form.onsubmit = (e) => {
        e.preventDefault();
        const a = normalize(input.value);
        if (!a) return;
        if ((p.answers || []).some((x) => normalize(x) === a) || (p.contains || []).some((x) => a.includes(normalize(x)))) win();
        else { wrong(wrongTexts[tries++ % 3]); input.select(); }
      };
      body.append(form);
      setTimeout(() => input.focus(), 50);
    }
    body.append(feedback);
    hints(foot, p.hints || [], p.solution || '', () => {
      const go = el('<button class="btn">Mit Lösung weiter</button>');
      go.onclick = () => win();
      foot.append(go);
    });
  });
}
