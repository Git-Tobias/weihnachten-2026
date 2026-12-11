// Intro: Der Schlitten fliegt über Frostwinkel, stottert, stürzt in den Kirchturm. BUMM.
import { introCaptions } from '../data/story.js';
import { emit } from '../state.js';
import { el, openModal, closeModal, wait } from '../ui.js';

export const reindeer = (x) => `<g transform="translate(${x} 0)">
  <ellipse cx="0" cy="0" rx="42" ry="18" fill="#7a4e33"/>
  <path d="M-30 10 l-14 26 M-16 12 l-4 28 M18 12 l10 26 M30 8 l20 22" stroke="#7a4e33" stroke-width="8" stroke-linecap="round"/>
  <path d="M30 -8 q14 -20 26 -28 l12 8 q-10 10 -20 30z" fill="#7a4e33"/>
  <ellipse cx="66" cy="-30" rx="16" ry="10" fill="#7a4e33"/><circle cx="80" cy="-30" r="4" fill="#2b2b3a"/>
  <path d="M58 -38 q-6 -18 -20 -22 M50 -50 l-6 -10 M64 -38 q6 -20 22 -24 M78 -56 l8 -6" stroke="#e9d8b8" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M36 -10 q10 -6 20 -4" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/></g>`;

const SLEIGH = `<g class="sl-bob">
  <path d="M-40 -6 L120 -14 M-30 -2 L210 -10" stroke="#c9a227" stroke-width="2.5"/>
  ${reindeer(140)}${reindeer(240)}
  <g transform="translate(-90 0)">
    <path d="M-90 30 q-20 0 -20 -18 M-90 30 h150 q26 0 26 -26" stroke="#c9a227" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-80 18 q-8 -46 18 -60 h70 q34 0 44 -34 q14 -6 20 6 q-6 60 -26 88z" fill="#d23c3c"/>
    <path d="M-70 -10 q0 -22 18 -28 h58" stroke="#f3c95b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="-30" cy="-58" r="22" fill="#d23c3c"/><circle cx="-30" cy="-76" r="16" fill="#f6c9a8"/>
    <path d="M-44 -72 q14 30 28 0z" fill="#fff"/><path d="M-46 -84 q10 -30 34 -10 l12 10 z" fill="#d23c3c"/><circle cx="2" cy="-74" r="6" fill="#fff"/>
    <rect x="-74" y="-66" width="30" height="26" rx="4" fill="#7b5cd6"/><rect x="-62" y="-66" width="6" height="26" fill="#f3c95b"/>
  </g></g>`;

export function village() {
  let s = '';
  const houses = [[60, 160, 140], [250, 120, 110], [400, 180, 160], [620, 140, 120], [800, 110, 150], [960, 170, 130], [1400, 150, 140], [1580, 130, 170], [1740, 160, 120]];
  houses.forEach(([x, w, h], i) => {
    const y = 900 - h;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 20}" fill="#2d2350"/><path d="M${x - 14} ${y + 4} L${x + w / 2} ${y - 60} L${x + w + 14} ${y + 4}z" fill="#2d2350"/>`;
    s += `<rect x="${x + w * 0.2}" y="${y + 30}" width="22" height="26" rx="3" fill="#ffd66b" opacity="${0.6 + (i % 3) * 0.15}"/>`;
    if (i % 2) s += `<rect x="${x + w * 0.62}" y="${y + 40}" width="22" height="26" rx="3" fill="#ffd66b" opacity=".8"/>`;
  });
  return s;
}

export function playIntro() {
  return new Promise(async (resolve) => {
    const o = el(`<div id="intro" class="overlay intro">
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        <g class="intro-stars"></g>
        <circle cx="1500" cy="200" r="70" fill="#fff3d6"/>
        <path d="M0 860 Q480 780 960 840 T1920 820 V1080 H0z" fill="#46407a"/>
        ${village()}
        <g class="church">
          <rect x="1150" y="660" width="190" height="260" fill="#2d2350"/>
          <rect x="1300" y="420" width="90" height="500" fill="#2d2350"/>
          <g class="spire"><path d="M1290 424 L1345 250 L1400 424z" fill="#2d2350"/></g>
          <circle cx="1345" cy="480" r="22" fill="#ffd66b" opacity=".8"/>
        </g>
        <path d="M0 920 Q480 880 960 910 T1920 900 V1080 H0z" fill="#eae6fa"/>
        <g class="puffs"></g>
        <g class="sl-move"><g class="sl-rot">${SLEIGH}</g></g>
        <g class="impact" opacity="0"></g>
      </svg>
      <div class="intro-bubble">Oh-oh.</div>
      <div class="intro-caption"></div>
      <div class="intro-boom">BUMM!</div>
      <div class="intro-flash"></div>
      <button class="btn btn-ghost intro-skip">Überspringen ›</button>
    </div>`);
    document.body.append(o);
    openModal('intro');
    const svg = o.querySelector('svg');
    const stars = o.querySelector('.intro-stars');
    for (let i = 0; i < 70; i++) stars.innerHTML += `<circle class="star" cx="${Math.random() * 1920}" cy="${Math.random() * 600}" r="${1 + Math.random() * 2}" style="animation-delay:${Math.random() * 4}s"/>`;

    const move = o.querySelector('.sl-move'), rot = o.querySelector('.sl-rot');
    const cap = o.querySelector('.intro-caption');
    let done = false, puffTimer = 0;
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(puffTimer);
      o.classList.add('out');
      setTimeout(() => { o.remove(); closeModal('intro'); resolve(); }, 700);
    };
    o.querySelector('.intro-skip').onclick = finish;

    const type = async (text) => {
      cap.textContent = '';
      cap.classList.add('show');
      for (let i = 1; i <= text.length && !done; i++) { cap.textContent = text.slice(0, i); await wait(42); }
    };
    const puff = (dark) => {
      const b = move.getBoundingClientRect();
      const m = svg.getScreenCTM().inverse();
      const p = new DOMPoint(b.left + b.width * 0.08, b.top + b.height * 0.55).matrixTransform(m);
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 14 + Math.random() * 12);
      c.setAttribute('fill', dark ? '#5e566e' : '#d9d2ea');
      c.setAttribute('class', 'puff');
      o.querySelector('.puffs').append(c);
      setTimeout(() => c.remove(), 2400);
    };

    type(introCaptions[0]);
    await wait(1300); if (done) return;
    emit('sfx', 'whoosh');
    move.animate([{ transform: 'translate(-500px, 260px)' }, { transform: 'translate(760px, 300px)' }],
      { duration: 3400, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    await wait(1500); if (done) return;
    type(introCaptions[1]);
    await wait(900); if (done) return;
    emit('sfx', 'sputter');
    puffTimer = setInterval(() => puff(true), 110);
    await wait(1000); if (done) return;
    o.querySelector('.intro-bubble').classList.add('show');
    rot.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(4deg)' }],
      { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
    emit('sfx', 'sputter');
    await wait(1100); if (done) return;
    o.querySelector('.intro-bubble').classList.remove('show');
    cap.classList.remove('show');
    emit('sfx', 'whoosh');
    move.animate([{ transform: 'translate(760px, 300px)' }, { transform: 'translate(1200px, 560px)' }],
      { duration: 1000, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' });
    rot.animate([{ transform: 'rotate(4deg)' }, { transform: 'rotate(38deg)' }], { duration: 1000, easing: 'ease-in', fill: 'forwards' });
    await wait(950); if (done) return;
    clearInterval(puffTimer);
    emit('sfx', 'crash');
    move.style.opacity = '0';
    o.classList.add('shake');
    o.querySelector('.intro-flash').classList.add('go');
    o.querySelector('.intro-boom').classList.add('show');
    o.querySelector('.spire').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(6deg)' }],
      { duration: 700, easing: 'ease-out', fill: 'forwards' });
    for (let i = 0; i < 14; i++) setTimeout(() => !done && puffAt(o, 1300 + Math.random() * 120, 560 + Math.random() * 60), i * 90);
    await wait(2400);
    finish();
  });
}

function puffAt(o, x, y) {
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 20 + Math.random() * 30);
  c.setAttribute('fill', '#6d6480'); c.setAttribute('class', 'puff big');
  o.querySelector('.puffs').append(c);
}
