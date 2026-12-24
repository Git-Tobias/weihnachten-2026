// Szene der Vorab-Seite (post.html): kleiner Ausschnitt von Frostwinkel, Mitte bei x = 0, Boden bei GROUND.
// Am Handy sieht man etwa x = -230 … 230, am Laptop bis ±900. data-teil erscheint, sobald die Aufgabe erledigt ist.
import { rng, GROUND as G, smoke, pine, win, lights, bake, snowCap, house } from './helpers.js';

const W = 1500; // halbe Breite der gemalten Welt

function sterne() {
  const r = rng(5);
  let s = '';
  for (let i = 0; i < 130; i++) s += `<circle class="star" cx="${((r() * 2 - 1) * W).toFixed(0)}" cy="${(r() * 520).toFixed(0)}" r="${(0.9 + r() * 1.8).toFixed(1)}" style="animation-delay:${(r() * 5).toFixed(1)}s"/>`;
  return s;
}

function berge() {
  const r = rng(7);
  const kette = (basis, hoehe, schritt, farbe) => {
    let d = `M${-W} ${G} V${basis}`;
    for (let x = -W; x < W; x += schritt) d += ` L${x + schritt / 2} ${(basis - hoehe * (0.4 + r() * 0.6)).toFixed(0)} L${x + schritt} ${(basis - r() * 20).toFixed(0)}`;
    return `<path d="${d} V${G}z" fill="${farbe}" stroke="${farbe}" stroke-width="22" stroke-linejoin="round"/>`;
  };
  let tannen = '';
  for (let x = -W; x < W; x += 34 + r() * 60) tannen += `<path transform="translate(${x.toFixed(0)} ${(735 + r() * 14).toFixed(0)}) scale(${(0.4 + r() * 0.4).toFixed(2)})" d="M0 -120 L40 -40 H24 L50 10 H-50 L-24 -40 H-40Z" fill="#46407a" stroke="#46407a" stroke-width="8" stroke-linejoin="round"/>`;
  return `${kette(650, 170, 210, '#5b4790')}${kette(700, 110, 160, '#6d58a6')}${tannen}<path d="M${-W} ${G} V738 Q-1100 706 -700 736 T0 730 T700 736 T${W} 730 V${G}z" fill="#8f7fc4"/>`;
}

const kirche = () => `
  <g data-wer="turm">
    <rect x="186" y="${G - 150}" width="170" height="150" rx="6" fill="#e9e1f5"/>
    <path d="M176 ${G - 146} L271 ${G - 226} L370 ${G - 146}z" fill="#3d4f8f" stroke="#3d4f8f" stroke-width="8" stroke-linejoin="round"/>
    ${snowCap(184, 362, G - 148, 11)}${win(236, G - 112, 32, 62, { arch: true })}${win(298, G - 112, 32, 62, { arch: true, flicker: true })}
    <rect x="140" y="${G - 300}" width="74" height="300" rx="6" fill="#ded3ef"/>
    <path d="M130 ${G - 296} L177 ${G - 402} L224 ${G - 296}z" fill="#3d4f8f" stroke="#3d4f8f" stroke-width="8" stroke-linejoin="round"/>
    <path d="M130 ${G - 296} L177 ${G - 402}" stroke="#f4f1ff" stroke-width="8" stroke-linecap="round"/>
    <path d="M177 ${G - 404} v-26 M168 ${G - 420} h18" stroke="#c9a227" stroke-width="5" stroke-linecap="round"/>
    <circle cx="177" cy="${G - 252}" r="21" fill="#fff" stroke="#3d4f8f" stroke-width="4"/>
    <path class="uhr-std" d="M177 ${G - 252} v-10" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/><path class="uhr-min" d="M177 ${G - 252} v-15" stroke="#2b2b3a" stroke-width="3" stroke-linecap="round"/>
    <path d="M155 ${G - 158} v-34 a22 22 0 0 1 44 0 v34z" fill="#3d3550"/>
    <g class="bell" style="transform-origin:177px ${G - 208}px"><path d="M177 ${G - 206} c-11 0 -13 12 -13 22 l-5 8 h36 l-5 -8 c0 -10 -2 -22 -13 -22z" fill="#f3c95b"/><circle cx="177" cy="${G - 172}" r="4" fill="#c9a227"/></g>
    <rect x="161" y="${G - 66}" width="32" height="66" rx="14" fill="#7a4a2f"/>
  </g>`;

function baum() {
  const kugeln = [[-60, -170, '#e5484d'], [50, -230, '#5ad1ff'], [-30, -300, '#f3c95b'], [78, -106, '#f3c95b'], [-100, -90, '#5ad1ff'], [14, -380, '#e5484d'], [0, -120, '#ff8ae0']]
    .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#fff" opacity=".7"/>`).join('');
  return `<g data-wer="baum"><g transform="translate(0 ${G + 4}) scale(.72)">
    <rect x="-20" y="-60" width="40" height="62" rx="6" fill="#6b4a36"/>
    <path d="M0 -470 L80 -330 H50 L120 -190 H80 L160 -50 H-160 L-80 -190 H-120 L-50 -330 H-80Z" fill="#2a7a5a" stroke="#2a7a5a" stroke-width="16" stroke-linejoin="round"/>
    <path d="M-70 -330 q35 14 70 0 q35 14 70 0 M-110 -190 q55 16 110 0 q55 16 110 0 M-150 -50 q75 18 150 0 q75 18 150 0" stroke="#f4f1ff" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g data-teil="lichter">${lights(-60, -360, 70, -300, 8, 8, 21)}${lights(-105, -240, 110, -170, 12, 11, 22)}${lights(-140, -110, 150, -40, 14, 14, 23)}</g>
    <g data-teil="schmuck">${kugeln}</g>
    <g data-teil="stern" transform="translate(0 -488)"><g class="tree-star"><polygon points="0,-34 9,-11 33,-11 14,4 21,28 0,14 -21,28 -14,4 -33,-11 -9,-11" fill="#f7d23c" stroke="#f7d23c" stroke-width="5" stroke-linejoin="round"/></g></g>
  </g></g>`;
}

const leiter = () => `<g data-wer="loetzinn"><g transform="translate(-112 ${G + 10}) rotate(9)">
    <path d="M-15 0 V-190 M15 0 V-190" stroke="#a0663f" stroke-width="7" stroke-linecap="round"/>
    <path d="${Array.from({ length: 8 }, (_, i) => `M-15 ${-18 - i * 22} h30`).join(' ')}" stroke="#a0663f" stroke-width="5"/>
    <g transform="translate(0 -96)"><g class="hammer"><use href="#elf" x="-30" y="-110" width="60" height="110" style="--hat:#5fb3a1;--band:#fff;--pom:#f7d23c"/></g></g>
  </g></g>`;

function wimpel() {
  const farben = ['#e5484d', '#f7d23c', '#36a36a', '#5ad1ff'];
  let s = '';
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12, x = -196 + t * 336, y = 640 + 4 * 44 * t * (1 - t) - 60 * t;
    s += `<path d="M${(x - 11).toFixed(1)} ${y.toFixed(1)} h22 l-11 24z" fill="${farben[i % 4]}"/>`;
  }
  return `<g data-teil="wimpel"><path d="M-196 640 Q-28 698 140 580" stroke="#2b2b3a" stroke-width="3" fill="none"/>${s}</g>`;
}

/** Läufer-Platzhalter: js/post.js bewegt sie. leute aus js/data/post.js */
const laeufer = (leute, reihe) => Object.entries(leute).filter(([, l]) => l.lauf?.[3] === reihe)
  .map(([id, l]) => `<g class="laeufer" data-wer="${id}"><rect x="-34" y="-116" width="68" height="124" fill="transparent"/><use href="#${l.figur}" x="-30" y="-110" width="60" height="110" style="${l.stil || ''}"/></g>`).join('');

export function szene(leute) {
  return `
  ${sterne()}
  <circle cx="-150" cy="450" r="74" fill="#fff" opacity=".07"/><circle cx="-150" cy="450" r="34" fill="#fff3d6"/><circle cx="-160" cy="444" r="5" fill="#efe2c0"/><circle cx="-140" cy="462" r="4" fill="#efe2c0"/>
  ${berge()}
  <g class="qualm">${smoke(-98, 690, { n: 9, dark: true, size: 1.9, dur: 4.4 })}${smoke(-70, 700, { n: 6, dark: true, size: 1.2, dur: 3.2 })}</g>
  <path d="M${-W} 1100 V${G - 20} Q-1100 ${G - 44} -700 ${G - 20} T0 ${G - 22} T700 ${G - 20} T${W} ${G - 22} V1100z" fill="#eae6fa"/>
  ${pine(-1010, G - 6, 1.2)}${house(-960, 150, 150, { wall: '#5fb3a1', roof: '#3d3550', seed: 4 })}${pine(-740, G - 10, 1.4, '#2a5f50')}
  ${house(-680, 160, 180, { wall: '#7a8fd9', roof: '#3d3550', seed: 6, flickerWin: true })}${pine(-470, G - 4, 1)}
  ${house(-330, 140, 150, { wall: '#f2b84b', roof: '#8a3f5a', seed: 2 })}
  ${kirche()}
  ${pine(420, G - 6, 1.3)}${house(480, 150, 170, { wall: '#e86f5a', seed: 3 })}${pine(700, G - 2, 1, '#2a5f50')}
  ${house(770, 170, 150, { wall: '#5fb3a1', roof: '#5a3f7a', seed: 8, flickerWin: true })}${pine(1010, G - 6, 1.3)}
  <g data-teil="lichter">${lights(-330, 684, -90, 700, 14, 9, 11)}${lights(210, 560, 480, 660, 22, 11, 12)}${lights(-680, 650, -330, 684, 20, 12, 13)}</g>
  ${baum()}
  ${wimpel()}
  ${leiter()}
  ${laeufer(leute, 0)}
  <g data-teil="schneemann"><g data-wer="gustav" transform="translate(120 ${G + 26})"><use href="#snowman" x="-50" y="-165" width="100" height="165" transform="scale(.78)"/></g></g>
  <g data-teil="baken">${bake(-196, G + 34, 0.8)}${bake(200, G + 44, 0.8)}</g>
  ${laeufer(leute, 1)}${laeufer(leute, 2)}
  <path d="M${-W} 1100 V950 Q-1125 910 -750 944 T0 940 T750 944 T${W} 940 V1100z" fill="#f7f5ff"/>`;
}

/** Briefumschlag mit Anschrift, Briefmarke und Siegel */
export const umschlag = (brief) => `<svg viewBox="0 0 360 240" role="img" aria-label="Brief an ${brief.an.join(' ')}">
  <rect x="6" y="10" width="348" height="224" rx="14" fill="#fff4dc"/>
  <path d="M6 222 L150 118 M354 222 L210 118" stroke="#e6d3a8" stroke-width="4"/>
  <path class="lasche" d="M8 20 Q8 10 20 10 H340 Q352 10 352 20 L194 128 Q180 137 166 128z" fill="#ffe9bd" stroke="#e6d3a8" stroke-width="4" stroke-linejoin="round"/>
  ${brief.stempel ? `<g transform="translate(86 158) rotate(-5)"><rect x="-62" y="-14" width="124" height="28" rx="6" fill="#fff4dc" stroke="#e5484d" stroke-width="3"/><text x="0" y="5" text-anchor="middle" font-size="14.5" font-weight="700" fill="#e5484d">${brief.stempel}</text></g>` : ''}
  <text x="26" y="196" font-size="19" font-weight="600" fill="#3a2766">${brief.an[0]}</text><text x="26" y="219" font-size="19" font-weight="600" fill="#3a2766">${brief.an[1]}</text>
  <g transform="translate(318 194) rotate(5)"><rect x="-23" y="-27" width="46" height="54" rx="3" fill="#fff" stroke="#e5484d" stroke-width="3" stroke-dasharray="4 3"/><rect x="-17" y="-21" width="34" height="42" fill="#6b3f8f"/>
    <path d="M0 -14 L8 -2 H4 L12 12 H-12 L-4 -2 H-8z" fill="#36a36a"/><rect x="-2" y="12" width="4" height="5" fill="#6b4a36"/><circle cx="0" cy="-15" r="3" fill="#f7d23c"/></g>
  <g transform="translate(262 190) rotate(-14)" fill="none" stroke="#5b4790" stroke-width="2" opacity=".6"><circle r="20"/><path d="M-32 -6 h64 M-32 6 h64"/></g>
  <g transform="translate(180 126)"><g class="siegel"><circle r="29" fill="#c23434"/><circle r="22" fill="#e5484d"/>
    <path d="M0 -13 V13 M-11 -6.5 L11 6.5 M-11 6.5 L11 -6.5" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g></svg>`;
