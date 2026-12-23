// FINALE (Station „finale“ am Schlittenwrack): erst die Startcheckliste abhaken, dann Countdown,
// dann startet der reparierte Schlitten mit Kasimir über Frostwinkel (Animation im Vollbild wie das Intro).
// Das Dorf steht im Vordergrund und winkt (js/art/finale.js).
// Am Ende: Weihnachtsgruß mit allen neun Geschenk-Symbolen und den Rekorden (Rennen, Badminton).
// opts: { title, who, names, checklist: [{ who, text }] }
import { el, wait } from '../ui.js';
import { emit, state } from '../state.js';
import { characters } from '../data/characters.js';
import { gifts, people } from '../data/gifts.js';
import { symbolSvg } from '../art/symbols.js';
import { village } from '../scenes/intro.js';
import { crowd, kasimirGalopp, sleigh } from '../art/finale.js';
import { playNotes, duck } from '../audio.js';
import { frame, mmss } from './shared.js';

const JINGLE = 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2';

// Schlitten mit Kasimir im Geschirr. Die Zugleinen laufen vom Bauchgurt zur Schlittenspitze.
const SLEIGH = () => `<g class="sl-bob">
  <path d="M112 -34 Q60 -20 6 -26 M112 -28 Q60 -12 4 -20" stroke="#8a2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g transform="translate(160 26) scale(.66)">${kasimirGalopp()}</g>
  <g transform="translate(-110 4)">${sleigh({ santa: true })}</g></g>`;

/** Teil 1: Checkliste im gewohnten Minispiel-Rahmen. Liefert true, sobald START gedrückt und der Countdown durch ist. */
function checklist(host, opts) {
  return new Promise((resolve) => {
    const { card, body, foot } = frame(host, { title: opts.title || 'Startcheckliste', who: opts.who || 'pixel', onCancel: () => resolve(false) });
    card.classList.add('mg-wide', 'ab');
    const items = opts.checklist || [];
    body.innerHTML = `<p class="mg-intro">Pixel liest vor, ihr hakt ab. Erst wenn alles erledigt ist, gibt es die Startfreigabe.</p>
      <div class="ab-list">${items.map((it, i) => {
        const ch = characters[it.who];
        return `<button class="ab-item" data-i="${i}">
          ${ch?.portrait ? `<svg class="ab-por" viewBox="0 0 200 200"><use href="#${ch.portrait}"/></svg>` : '<span class="ab-por">🦌</span>'}
          <span class="ab-text"><b>${ch?.name || ''}</b>${it.text}</span><i class="ab-box"></i></button>`;
      }).join('')}</div>
      <div class="ab-count"></div>`;
    const status = el('<span class="ab-status"></span>');
    const startBtn = el('<button class="btn btn-big ab-start" disabled>START</button>');
    foot.append(status, startBtn);
    const update = () => {
      const n = body.querySelectorAll('.ab-item.on').length;
      status.textContent = n < items.length ? `${n} von ${items.length} abgehakt` : 'Alles bereit! Startfreigabe erteilt.';
      startBtn.disabled = n < items.length;
      if (!startBtn.disabled) startBtn.classList.add('ready');
    };
    body.querySelectorAll('.ab-item').forEach((b) => (b.onclick = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on');
      emit('sfx', 'note');
      update();
    }));
    startBtn.onclick = async () => {
      if (startBtn.disabled) return;
      startBtn.disabled = true;
      card.querySelector('.mg-cancel')?.remove();
      card.classList.add('solved');
      const c = body.querySelector('.ab-count');
      for (const t of ['3', '2', '1', 'LOS!']) {
        c.textContent = t;
        c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick');
        emit('sfx', t === 'LOS!' ? 'unlock' : 'click');
        await wait(800);
      }
      resolve(true);
    };
    update();
  });
}

/** Bestwerte vom Abend. Fehlt einer (z. B. im Windschatten ins Ziel gerollt), bleibt er weg. */
function recordRow() {
  const { rennen, serie } = state.records;
  const rows = [];
  if (rennen > 0) rows.push(['Bestzeit zur Frostwinkler Alpe', `${mmss(rennen)} min`]);
  if (serie > 1) rows.push(['Längste Serie gegen Trainer Udo', `${serie} Punkte`]);
  return rows.length ? `<div class="ab-records">${rows.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>` : '';
}

/** Teil 2: Abflug im Vollbild. */
export function takeoff(names = 'Markus, Bettina und Steffen') {
  return new Promise(async (resolve) => {
    const o = el(`<div class="overlay intro outro">
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        <g class="intro-stars"></g>
        <circle cx="1500" cy="220" r="90" fill="#fff3d6"/><circle cx="1500" cy="220" r="130" fill="#fff3d6" opacity=".12"/>
        <path d="M0 860 Q480 780 960 840 T1920 820 V1080 H0z" fill="#46407a"/>
        ${village()}
        <rect x="1300" y="420" width="90" height="500" fill="#2d2350"/><path d="M1290 424 L1345 250 L1400 424z" fill="#2d2350"/>
        <circle cx="1345" cy="480" r="22" fill="#ffd66b" opacity=".8"/>
        <path d="M0 920 Q480 880 960 910 T1920 900 V1080 H0z" fill="#eae6fa"/>
        <g class="trail"></g>
        <g class="sl-move"><g class="sl-flip">${SLEIGH()}</g></g>
        ${crowd()}
      </svg>
      <div class="intro-caption"></div>
      <div class="ab-sky"><span>Frohe Weihnachten,</span><span>${names}!</span></div>
      <div class="ab-end">
        <h1>Frohe Weihnachten!</h1>
        <p class="ab-names">${names}</p>
        <div class="ab-gifts">${gifts.map((g, i) => `<span style="animation-delay:${(0.3 + i * 0.12).toFixed(2)}s" title="${people[g.person].name}: ${g.title}">${symbolSvg(g.symbol, people[g.person].color)}</span>`).join('')}</div>
        ${recordRow()}
        <p class="ab-thanks">Alle neun Geschenke gefunden. Der Weihnachtsmann ist unterwegs, und ganz Frostwinkel winkt hinterher.</p>
        <button class="btn btn-big">Zurück nach Frostwinkel</button>
      </div>
      <button class="btn btn-ghost intro-skip">Überspringen ›</button>
    </div>`);
    document.body.append(o);
    const svg = o.querySelector('svg');
    const stars = o.querySelector('.intro-stars');
    for (let i = 0; i < 80; i++) stars.innerHTML += `<circle class="star" cx="${Math.random() * 1920}" cy="${Math.random() * 640}" r="${1 + Math.random() * 2}" style="animation-delay:${Math.random() * 4}s"/>`;
    const move = o.querySelector('.sl-move'), flip = o.querySelector('.sl-flip');
    const cap = o.querySelector('.intro-caption');
    const trail = o.querySelector('.trail');
    let done = false, timer = 0, music = 0;

    const sparkle = () => {
      const b = move.getBoundingClientRect();
      if (!b.width) return;
      const m = svg.getScreenCTM().inverse();
      const p = new DOMPoint(b.left + b.width * (flip.dataset.dir === 'l' ? 0.85 : 0.15), b.top + b.height * 0.75).matrixTransform(m);
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', p.x + (Math.random() * 30 - 15)); c.setAttribute('cy', p.y + (Math.random() * 30 - 15));
      c.setAttribute('r', 5 + Math.random() * 7);
      c.setAttribute('fill', ['#f7d23c', '#fff', '#ffd66b', '#5ad1ff', '#ff8ae0'][Math.floor(Math.random() * 5)]);
      c.setAttribute('class', 'spark');
      trail.append(c);
      setTimeout(() => c.remove(), 4200);
    };
    const end = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      o.querySelector('.intro-skip').remove();
      o.classList.add('ending');
    };
    o.querySelector('.intro-skip').onclick = end;
    o.querySelector('.ab-end button').onclick = () => {
      emit('sfx', 'click');
      clearTimeout(music);
      duck(false);
      o.classList.add('out');
      setTimeout(() => { o.remove(); resolve(); }, 700);
    };

    cap.textContent = 'Heiligabend, kurz vor Mitternacht. Startfreigabe für Schlitten 1.';
    cap.classList.add('show');
    duck(true);
    const sec = playNotes(JINGLE, { bpm: 150, kind: 'bell' });
    music = setTimeout(() => duck(false), sec * 1000 + 800);
    await wait(1200); if (done) return;
    emit('sfx', 'whoosh');
    o.classList.add('fly');
    timer = setInterval(sparkle, 35);
    await move.animate([
      { transform: 'translate(-320px, 930px) rotate(0deg)' },
      { transform: 'translate(520px, 905px) rotate(-3deg)', offset: 0.28 },
      { transform: 'translate(1000px, 640px) rotate(-16deg)', offset: 0.55 },
      { transform: 'translate(1440px, 330px) rotate(-12deg)', offset: 0.78 },
      { transform: 'translate(2350px, 150px) rotate(-6deg)' },
    ], { duration: 5200, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
    if (done) return;
    cap.classList.remove('show');
    flip.dataset.dir = 'l';
    flip.setAttribute('transform', 'scale(-1 1)');
    o.querySelector('.ab-sky').classList.add('show');
    emit('sfx', 'whoosh');
    await move.animate([
      { transform: 'translate(2350px, 420px) rotate(4deg)' },
      { transform: 'translate(960px, 330px) rotate(-2deg)', offset: 0.5 },
      { transform: 'translate(-420px, 380px) rotate(4deg)' },
    ], { duration: 5200, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
    if (done) return;
    await wait(1200);
    end();
  });
}

export function start(host, opts = {}) {
  return new Promise(async (resolve) => {
    const go = await checklist(host, opts);
    if (!go) return resolve(false);
    await takeoff(opts.names || 'Markus, Bettina und Steffen');
    resolve(true);
  });
}
