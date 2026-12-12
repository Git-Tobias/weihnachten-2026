// Minispiel „Filmriss“ (Station s2, Lichtspiele): Filmschnipsel aus Emojis erkennen, Runde für Runde.
// Falsche Antworten werden durchgestrichen, das kostet nichts. Erleichterung: Nach je 3 Fehlgriffen
// streicht Lotte zu Beginn jeder Runde eine falsche Antwort (ab 6 Fehlgriffen zwei).
// Am Ende läuft die Premiere-Rolle durch den Projektor.
// opts: { title, who, intro, rounds: [{ show, options[], correct }], premiere }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { frame, assist } from './shared.js';

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

function strip(show) {
  const frames = show.split(/\s+/).filter(Boolean);
  return `<div class="fr-strip"><div class="fr-holes"></div>
    <div class="fr-frames">${frames.map((f, i) => `<span class="fr-frame" style="animation-delay:${i * 0.08}s">${f}</span>`).join('')}</div>
    <div class="fr-holes"></div></div>`;
}

export function start(host, opts = {}) {
  const rounds = opts.rounds || [];
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Filmriss', who: opts.who || 'lotte', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'fr');
    const help = assist(3);
    let n = 0, busy = false;

    body.innerHTML = `<p class="mg-intro">${opts.intro || 'Welcher Film ist das?'}</p>
      <div class="fr-stage"></div>
      <div class="mg-options fr-options"></div>
      <p class="mg-feedback fr-status"></p>`;
    const stage = body.querySelector('.fr-stage');
    const optsEl = body.querySelector('.fr-options');
    const status = body.querySelector('.fr-status');
    const reels = el(`<div class="fr-reels">${rounds.map(() => '<i class="fr-reel"></i>').join('')}</div>`);
    const counter = el('<span class="fr-count"></span>');
    foot.append(reels, counter);

    const round = () => {
      const r = rounds[n];
      counter.textContent = `Schnipsel ${n + 1} von ${rounds.length}`;
      stage.innerHTML = strip(r.show);
      status.textContent = '';
      status.className = 'mg-feedback fr-status';
      const list = shuffle(r.options.map((text, i) => ({ text, ok: i === r.correct })));
      optsEl.innerHTML = '';
      list.forEach((o) => {
        const b = el('<button class="mg-option"></button>');
        b.textContent = o.text;
        b.onclick = () => answer(b, o.ok);
        o.btn = b;
        optsEl.append(b);
      });
      // Erleichterung: Lotte streicht falsche Antworten
      const strike = Math.min(2, help.level);
      shuffle(list.filter((o) => !o.ok)).slice(0, strike).forEach((o) => { o.btn.disabled = true; o.btn.title = 'Lotte: Der ist es sicher nicht.'; });
      if (strike) { status.textContent = `Lotte hat ${strike === 1 ? 'eine falsche Antwort' : 'zwei falsche Antworten'} gestrichen.`; }
    };

    const answer = async (b, ok) => {
      if (busy || stopped) return;
      if (!ok) {
        b.disabled = true;
        help.fail();
        emit('sfx', 'nope');
        status.className = 'mg-feedback fr-status bad';
        status.textContent = ['Nein, der läuft woanders.', 'Den hat Lotte letzte Woche gezeigt. Der ist es nicht.', 'Knapp daneben. Schaut noch mal auf die Bilder.'][(help.fails - 1) % 3];
        return;
      }
      busy = true;
      emit('sfx', 'unlock');
      b.classList.add('fr-right');
      status.className = 'mg-feedback fr-status ok';
      status.textContent = `Richtig: ${rounds[n].options[rounds[n].correct]}!`;
      reels.children[n].classList.add('on');
      stage.firstElementChild.classList.add('out');
      await wait(1000);
      if (stopped) return;
      n++;
      busy = false;
      if (n < rounds.length) round(); else premiere();
    };

    const premiere = async () => {
      card.classList.add('solved');
      counter.textContent = 'Alle Rollen sortiert!';
      optsEl.remove();
      status.textContent = '';
      stage.innerHTML = `<div class="fr-cinema">
        <div class="fr-screen"><div class="fr-curtain l"></div><div class="fr-curtain r"></div>
          <div class="fr-title"><small>Premiere</small>${opts.premiere || 'Der Film'}</div></div>
        <div class="fr-beam"></div><div class="fr-proj">🎞️</div></div>`;
      emit('sfx', 'reward');
      await wait(400);
      stage.querySelector('.fr-cinema').classList.add('go');
      await wait(1800);
      if (stopped) return;
      const go = el('<button class="btn btn-big">Film ab!</button>');
      go.onclick = () => { emit('sfx', 'click'); finish(true); };
      foot.append(go);
    };
    round();
  });
}
