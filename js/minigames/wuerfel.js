// Minispiel „Der kritische Treffer“ (Station s1, Saal 1 der Lichtspiele): W20-Logikrätsel.
// Jeder Held bekommt einen Wurf (jede Zahl genau einmal). Die Aussagen der Spieler müssen alle stimmen.
// Hilfe: „Würfe prüfen“ verrät zuerst nur, wie viele Aussagen passen. Nach 3 Fehlversuchen wird jede Aussage
// grün/rot markiert, nach 6 wird je ein richtiger Wurf festgelegt. Dazu 3 Tipps + Lösung.
// opts: { title, who, intro, values[], heroes[{id,name,icon,color}], clues[{who,text,test(w)}], solution{}, hints[], solutionText }
import { el, wait } from '../ui.js';
import { emit } from '../state.js';
import { frame, hints, assist, shake } from './shared.js';

/** W20 als SVG (Ikosaeder von vorn), value = Zahl oder '?' */
function d20(value, color = '#7b5cd6', cls = '') {
  return `<svg class="wf-die ${cls}" viewBox="0 0 100 100" aria-hidden="true">
    <polygon points="50,3 92,27 92,73 50,97 8,73 8,27" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="50,24 80,70 20,70" fill="#fff" fill-opacity=".22"/>
    <path d="M50 3 L50 24 M92 27 L50 24 M92 27 L80 70 M92 73 L80 70 M50 97 L80 70 M50 97 L20 70 M8 73 L20 70 M8 27 L20 70 M8 27 L50 24"
      stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none"/>
    <text x="50" y="61" text-anchor="middle" font-size="${String(value).length > 1 ? 26 : 30}" font-weight="700" fill="#fff">${value}</text></svg>`;
}

export function start(host, opts = {}) {
  const { heroes = [], values = [], clues = [], solution = {} } = opts;
  return new Promise((resolve) => {
    let stopped = false;
    const finish = (ok) => { stopped = true; resolve(ok); };
    const { card, body, foot } = frame(host, { title: opts.title || 'Der kritische Treffer', who: opts.who || 'bodo', onCancel: () => finish(false) });
    card.classList.add('mg-wide', 'wf');
    const help = assist(3);
    const pick = {};      // heroId → Zahl
    const locked = new Set();
    const byId = Object.fromEntries(heroes.map((h) => [h.id, h]));

    body.innerHTML = `<p class="mg-intro">${opts.intro || ''}</p>
      <div class="wf-heroes">${heroes.map((h) => `
        <div class="wf-hero" data-h="${h.id}" style="--hc:${h.color}">
          <div class="wf-icon">${h.icon}</div>
          <div class="wf-name">${h.name}</div>
          <div class="wf-diebox"></div>
          <div class="wf-chips">${values.map((v) => `<button class="wf-chip" data-v="${v}">${v}</button>`).join('')}</div>
        </div>`).join('')}</div>
      <ul class="wf-clues">${clues.map((c, i) => `
        <li class="wf-clue" data-i="${i}" style="--hc:${byId[c.who]?.color || '#5b4790'}">
          <span class="wf-ci">${byId[c.who]?.icon || '💬'}</span><span><b>${byId[c.who]?.name || ''}:</b> ${c.text}</span><i class="wf-mark"></i>
        </li>`).join('')}</ul>
      <p class="mg-feedback wf-status"></p>`;
    const status = body.querySelector('.wf-status');
    const check = el('<button class="btn wf-check">Würfe prüfen</button>');
    foot.append(check);

    const render = () => {
      heroes.forEach((h) => {
        const box = body.querySelector(`.wf-hero[data-h="${h.id}"]`);
        const v = pick[h.id];
        box.querySelector('.wf-diebox').innerHTML = d20(v ?? '?', v ? h.color : '#c9c3dc');
        box.classList.toggle('locked', locked.has(h.id));
        box.querySelectorAll('.wf-chip').forEach((c) => {
          c.classList.toggle('on', +c.dataset.v === v);
          c.classList.toggle('used', +c.dataset.v !== v && Object.values(pick).includes(+c.dataset.v));
          c.disabled = locked.has(h.id);
        });
      });
      check.disabled = heroes.some((h) => !pick[h.id]);
    };

    body.querySelectorAll('.wf-hero').forEach((box) => box.addEventListener('click', (e) => {
      const chip = e.target.closest('.wf-chip');
      if (!chip || stopped) return;
      const h = box.dataset.h, v = +chip.dataset.v;
      if (locked.has(h)) return;
      emit('sfx', 'type');
      const other = Object.keys(pick).find((k) => k !== h && pick[k] === v);
      if (other && locked.has(other)) { shake(chip); return; }
      if (other) { if (pick[h]) pick[other] = pick[h]; else delete pick[other]; }
      pick[h] = v;
      body.querySelectorAll('.wf-clue').forEach((c) => c.classList.remove('ok', 'bad'));
      status.textContent = '';
      render();
      box.querySelector('.wf-die').classList.add('roll');
    }));

    const win = async () => {
      stopped = true;
      check.remove();
      emit('sfx', 'unlock');
      card.classList.add('solved');
      const crit = heroes.find((h) => pick[h.id] === Math.max(...values));
      const fumble = heroes.find((h) => pick[h.id] === Math.min(...values));
      body.querySelectorAll('.wf-die').forEach((d) => d.classList.add('roll-big'));
      await wait(700);
      if (crit) body.querySelector(`.wf-hero[data-h="${crit.id}"]`).classList.add('crit');
      if (fumble) body.querySelector(`.wf-hero[data-h="${fumble.id}"]`).classList.add('fumble');
      status.className = 'mg-feedback wf-status ok';
      status.textContent = `Kritischer Treffer! ${crit?.name || ''} hatte die natürliche ${Math.max(...values)}.`;
      emit('sfx', 'reward');
      await wait(2200);
      resolve(true);
    };

    check.onclick = () => {
      if (stopped || check.disabled) return;
      const testable = clues.filter((c) => c.test);
      const res = testable.map((c) => !!c.test(pick));
      if (res.every(Boolean)) return win();
      help.fail();
      emit('sfx', 'nope');
      shake(card);
      const okCount = res.filter(Boolean).length;
      status.className = 'mg-feedback wf-status bad';
      status.textContent = `${okCount} von ${testable.length} Aussagen passen. Da stimmt noch was nicht.`;
      // Ab 3 Fehlversuchen: Aussagen einzeln markieren
      if (help.level >= 1) {
        clues.forEach((c, i) => {
          if (!c.test) return;
          body.querySelector(`.wf-clue[data-i="${i}"]`).classList.add(c.test(pick) ? 'ok' : 'bad');
        });
        status.textContent += ' Rot markiert: Diese Aussagen passen noch nicht.';
      }
      // Ab 6 Fehlversuchen: je Stufe einen richtigen Wurf festlegen
      while (help.level >= 2 && locked.size < help.level - 1 && locked.size < heroes.length - 1) {
        const h = heroes.find((x) => !locked.has(x.id) && pick[x.id] !== solution[x.id]) || heroes.find((x) => !locked.has(x.id));
        const other = Object.keys(pick).find((k) => pick[k] === solution[h.id]);
        if (other && other !== h.id) delete pick[other];
        pick[h.id] = solution[h.id];
        locked.add(h.id);
        status.textContent += ` Bodo legt fest: ${h.name} hatte die ${solution[h.id]}.`;
      }
      render();
    };

    hints(foot, opts.hints || [], opts.solutionText || '', () => {
      heroes.forEach((h) => { pick[h.id] = solution[h.id]; locked.add(h.id); });
      render();
      check.remove();
      const go = el('<button class="btn">Mit Lösung weiter</button>');
      go.onclick = () => { if (!stopped) win(); };
      foot.append(go);
    });
    render();
  });
}
