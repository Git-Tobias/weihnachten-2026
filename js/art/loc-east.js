// Orte 6–10: Kino, Tüftlerwerkstatt, Eislaufteich, Campingplatz, Waldrand
import { GROUND as G, smoke, pine, win, lights, bake, snowCap, sign, elf, elfHs, hs, house, zettel } from './helpers.js';

export function kino(x) {
  const bx = x + 40, bw = 330, bh = 280, by = G - bh, dx = bx + 115;
  let bulbs = '';
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    bulbs += `<circle class="chase" cx="${bx + 10 + t * (bw - 20)}" cy="${by + 18}" r="5" style="animation-delay:${(i * 0.08).toFixed(2)}s"/>`;
    bulbs += `<circle class="chase" cx="${bx + 10 + t * (bw - 20)}" cy="${by + 92}" r="5" style="animation-delay:${((17 - i) * 0.08).toFixed(2)}s"/>`;
  }
  return `
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#b8324a"/>
  <path d="M${bx - 10} ${by + 4} h${bw + 20} v-30 q-${(bw + 20) / 2} -50 -${bw + 20} 0z" fill="#8a2238"/>
  ${snowCap(bx - 10, bx + bw + 10, by - 36, 10)}
  <rect x="${bx - 6}" y="${by + 6}" width="${bw + 12}" height="100" rx="8" fill="#2b2b3a"/>
  ${bulbs}
  <text x="${bx + bw / 2}" y="${by + 68}" text-anchor="middle" font-size="40" font-weight="700" fill="#ffd66b" letter-spacing="6">LICHTSPIELE</text>
  <rect x="${bx + 20}" y="${by + 130}" width="70" height="96" rx="6" fill="#f3c95b"/><rect x="${bx + 26}" y="${by + 136}" width="58" height="84" rx="4" fill="#3d3550"/>
  <path d="M${bx + 40} ${by + 200} l15 -40 l15 40z" fill="#5ad1ff"/><circle cx="${bx + 55}" cy="${by + 150}" r="8" fill="#f3c95b"/>
  <rect x="${bx + bw - 90}" y="${by + 130}" width="70" height="96" rx="6" fill="#f3c95b"/><rect x="${bx + bw - 84}" y="${by + 136}" width="58" height="84" rx="4" fill="#3d3550"/>
  <text x="${bx + bw - 55}" y="${by + 160}" text-anchor="middle" font-size="13" font-weight="700" fill="#f7d23c">HEUTE</text>
  <text x="${bx + bw - 55}" y="${by + 200}" text-anchor="middle" font-size="40" font-weight="700" fill="#e5484d">?</text>
  <path d="M${dx} ${G} v-100 a50 50 0 0 1 100 0 v100z" fill="#2a1730"/>
  <path d="M${dx + 10} ${G} v-96 a40 40 0 0 1 80 0 v96z" fill="#ffb347" opacity=".35"/>
  <g class="win-flicker"><circle cx="${dx + 30}" cy="${G - 60}" r="5" fill="#f7d23c"/><circle cx="${dx + 70}" cy="${G - 74}" r="4" fill="#5ad1ff"/></g>
  ${hs('saaltuer', `<path d="M0 0 v-100 a50 50 0 0 1 100 0 v100z" fill="#5a1828"/>
    <rect x="10" y="-96" width="80" height="20" rx="4" fill="#ffd66b" opacity=".8"/>
    <text x="50" y="-81" text-anchor="middle" font-size="13" font-weight="700" fill="#5a1828">SAAL 1</text>
    <path d="M50 -70 V0" stroke="#3d0f1c" stroke-width="3"/><circle cx="42" cy="-38" r="4" fill="#f3c95b"/><circle cx="58" cy="-38" r="4" fill="#f3c95b"/>`, dx, G)}
  ${hs('lotte', '<use href="#lotte" x="-40" y="-175" width="80" height="175"/>', x + 92, G + 10)}
  ${hs('bodo', '<use href="#bodo" x="-40" y="-175" width="80" height="175"/>', dx + 50, G + 4)}
  ${hs('zipfel', '<use href="#elf-goblin" x="-30" y="-110" width="60" height="110"/>', x + 290, G + 8)}
  ${turnhalle(x + 398)}
  ${hs('elf_abspann', '<use href="#elf-3d" x="-30" y="-110" width="60" height="110"/>', x + 372, G + 14)}
  ${elfHs('elf_popcorn', x + 200, x + 40, x + 360, 'elf-popcorn', 26)}
  ${sign(bx + bw / 2, G + 70, 'Lichtspiele Frostwinkel', { size: 20 })}`;
}

/** Kleine Turnhalle neben dem Kino (Trainer Udo, Kapitel 3). x = linke Kante */
function turnhalle(x) {
  const w = 170, h = 186, y = G - h;
  return `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#5fb3a1"/>
  <path d="M${x - 10} ${y + 6} h${w + 20} v-22 q-${(w + 20) / 2} -24 -${w + 20} 0z" fill="#3d4f8f"/>
  ${snowCap(x - 10, x + w + 10, y - 16, 10)}
  <g transform="translate(${x + 150} ${y - 30}) rotate(24)"><path d="M-7 0 L-12 -22 H12 L7 0Z" fill="#fff" stroke="#c9cde0" stroke-width="1.5"/><path d="M-4 -22 L-3 0 M4 -22 L3 0" stroke="#c9cde0" stroke-width="1.2"/><circle cy="4" r="7" fill="#e5484d"/></g>
  <rect x="${x + 14}" y="${y + 18}" width="${w - 28}" height="34" rx="8" fill="#2b2b3a"/>
  <text x="${x + w / 2}" y="${y + 42}" text-anchor="middle" font-size="18" font-weight="700" fill="#f7d23c" letter-spacing="2">TURNHALLE</text>
  ${win(x + 16, y + 66, 60, 44, { flicker: true })}
  <g transform="translate(${x + 128} ${y + 67}) scale(.7)"><circle r="22" fill="#fff" stroke="#3d4f8f" stroke-width="4"/>
    <path d="M-6 8 L-11 -12 H11 L6 8Z" fill="#f4f1ff" stroke="#9a9aa8" stroke-width="1.5"/><path d="M-3.5 -12 L-2.5 8 M3.5 -12 L2.5 8" stroke="#9a9aa8" stroke-width="1.2"/><circle cy="11" r="6" fill="#e5484d"/></g>
  ${hs('hallentuer', `<rect x="-26" y="-104" width="52" height="104" rx="6" fill="#2f6b57"/>
    <rect x="-20" y="-96" width="40" height="30" rx="4" fill="#bfe3f7"/>
    <rect x="-15" y="-56" width="30" height="24" rx="2" fill="#fffbe6" stroke="#e6dcb8" stroke-width="2" transform="rotate(-4)"/>
    <path d="M-9 -49 h18 M-9 -42 h12" stroke="#9a9aa8" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="17" cy="-28" r="4" fill="#f3c95b"/>`, x + 128, G)}
  ${hs('udo', '<use href="#udo" x="-40" y="-175" width="80" height="175"/>', x + 54, G + 12)}`;
}

export function werkstatt(x) {
  const bx = x + 60, bw = 330, bh = 250, by = G - bh;
  const gear = (cx, cy, r, cls) => {
    let teeth = '';
    for (let i = 0; i < 8; i++) teeth += `<rect x="-7" y="${-r - 10}" width="14" height="16" rx="3" transform="rotate(${i * 45})"/>`;
    return `<g transform="translate(${cx} ${cy})"><g class="${cls}" fill="#c9a227">${teeth}<circle r="${r}"/><circle r="${r * 0.4}" fill="#3d3550"/></g></g>`;
  };
  return `
  ${pine(x + 46, G, .9, '#2a5f50')}
  <rect x="${bx + 250}" y="${by - 120}" width="30" height="100" fill="#4a4a5a"/>${smoke(bx + 265, by - 126, { n: 6, size: 1.1 })}
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="#a0663f"/>
  <path d="M${bx} ${by + 40} h${bw} M${bx} ${by + 90} h${bw} M${bx} ${by + 140} h${bw} M${bx} ${by + 190} h${bw}" stroke="#8a5434" stroke-width="4"/>
  <path d="M${bx - 24} ${by + 8} L${bx + bw / 2} ${by - 90} L${bx + bw + 24} ${by + 8}z" fill="#4a4a5a" stroke="#4a4a5a" stroke-width="10" stroke-linejoin="round"/>
  ${snowCap(bx - 14, bx + bw + 14, by + 6, 14)}
  <rect x="${bx + 30}" y="${G - 170}" width="150" height="170" rx="8" fill="#6b3f2a"/>
  <path d="M${bx + 30} ${G - 170} l150 170 M${bx + 180} ${G - 170} l-150 170" stroke="#8a5434" stroke-width="8"/>
  ${win(bx + 220, by + 60, 70, 60, { flicker: true })}
  ${gear(bx + bw / 2, by - 14, 26, 'spin')}${gear(bx + bw / 2 + 44, by + 10, 16, 'spin-rev')}
  ${zettel('zettel2', bx + 200, G - 92, -8)}
  ${elfHs('elf_loetzinn', x + 130, x + 60, x + 200, 'elf-box', 26, '--hat:#2f7de1;--pom:#f7d23c')}
  ${hs('rolle', `<g transform="translate(${x + 470} ${G})">
    <path d="M-80 -150 h170 v12 h-170z" fill="#4a4a5a"/><rect x="-78" y="-150" width="8" height="150" fill="#6b4a36"/><rect x="82" y="-150" width="8" height="150" fill="#6b4a36"/>
    ${snowCap(-86, 96, -150, 8)}
    <g transform="translate(-14 0) scale(.88)">
      <!-- Rollentrainer: Hinterrad im Ständer mit Bremsrolle, Vorderrad auf dem Klotz -->
      <path d="M-34 -32 L-58 0 M-34 -32 L-12 0" stroke="#4a4a5a" stroke-width="6" stroke-linecap="round"/>
      <rect x="-66" y="-4" width="62" height="6" rx="3" fill="#2b2b3a"/>
      <rect x="-72" y="-22" width="18" height="16" rx="5" fill="#3d3550"/><circle cx="-56" cy="-8" r="6" fill="#9a9aa8"/>
      <rect x="28" y="-4" width="36" height="8" rx="3" fill="#2b2b3a"/>
      <g fill="none" stroke="#2b2b3a" stroke-width="5"><circle cx="-34" cy="-32" r="27"/><circle cx="46" cy="-32" r="27"/></g>
      <g stroke="#9a9aa8" stroke-width="1.5" opacity=".7"><path d="M-34 -57 V-7 M-59 -32 H-9 M46 -57 V-7 M21 -32 H71"/></g>
      <circle cx="-34" cy="-32" r="3.5" fill="#4a4a5a"/><circle cx="46" cy="-32" r="3.5" fill="#4a4a5a"/>
      <g fill="none" stroke="#2f7de1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-34 -32 L0 -26 L-10 -72 Z"/><path d="M-10 -72 L34 -70 L37 -60 L0 -26"/><path d="M37 -60 L46 -32"/>
      </g>
      <path d="M-10 -72 l-3 -11" stroke="#4a4a5a" stroke-width="4" stroke-linecap="round"/>
      <path d="M-24 -85 q10 -3 20 0" stroke="#2b2b3a" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M34 -70 l2 -6 h10 q8 0 8 8 q0 6 -6 6" stroke="#4a4a5a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="0" cy="-26" r="7" fill="#4a4a5a"/><path d="M0 -26 l6 12" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/><rect x="1" y="-15" width="11" height="4" rx="2" fill="#2b2b3a"/>
    </g>
    <!-- Bildschirm mit MyWusch unter dem Dach, Ventilator davor -->
    <path d="M60 -138 v8" stroke="#4a4a5a" stroke-width="4"/>
    <g transform="translate(60 -114)"><rect x="-24" y="-17" width="48" height="32" rx="5" fill="#2b2b3a"/><rect x="-20" y="-13" width="40" height="24" rx="3" fill="#5ad1ff"/>
      <path d="M-16 6 l9 -8 l7 4 l12 -12" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(68 -26)"><rect x="-3" y="0" width="6" height="24" fill="#4a4a5a"/><rect x="-10" y="22" width="20" height="4" rx="2" fill="#4a4a5a"/><circle r="13" fill="#e8e8f0" stroke="#4a4a5a" stroke-width="3"/>
      <path d="M0 0 l-4 -9 a9 9 0 0 1 8 0z M0 0 l9 3 a9 9 0 0 1 -4 7z M0 0 l-5 7 a9 9 0 0 1 -4 -7z" fill="#9a9aa8"/></g>
  </g>`)}
  ${hs('tilda', '<use href="#tilda" x="-40" y="-175" width="80" height="175"/>', x + 360, G + 10)}
  ${sign(bx + bw / 2, G + 70, 'Tüftlerwerkstatt')}`;
}

export function teich(x) {
  const cx = x + 300;
  return `
  ${pine(x + 40, G - 30, 1.1, '#2a5f50')}${pine(x + 560, G - 30, 1.3)}${pine(x + 480, G - 50, .8, '#2a5f50')}
  <ellipse cx="${cx}" cy="${G + 70}" rx="270" ry="66" fill="#bfe3f7" stroke="#f4f1ff" stroke-width="12"/>
  <path d="M${cx - 180} ${G + 60} l60 -16 M${cx + 40} ${G + 90} l80 -20 M${cx - 40} ${G + 50} l30 -8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <g class="skater" data-cx="${cx}" data-cy="${G + 66}" data-rx="200" data-ry="40" data-speed=".35">
    <g><rect x="-8" y="-50" width="16" height="30" rx="6" fill="#e5484d"/><circle cx="0" cy="-60" r="10" fill="#f6c9a8"/><path d="M-10 -66 q10 -14 20 0z" fill="#5fb3a1"/><path d="M-6 -20 l-4 18 M6 -20 l4 18" stroke="#3d3550" stroke-width="5"/><path d="M-16 0 h14 M4 0 h14" stroke="#9a9aa8" stroke-width="3"/></g>
  </g>
  <g class="skater" data-cx="${cx}" data-cy="${G + 70}" data-rx="150" data-ry="30" data-speed="-.5" data-phase="2">
    <g><rect x="-7" y="-44" width="14" height="26" rx="6" fill="#7b5cd6"/><circle cx="0" cy="-54" r="9" fill="#f6c9a8"/><path d="M-9 -58 q9 -14 18 0z" fill="#f3c95b"/><path d="M-5 -18 l-4 16 M5 -18 l4 16" stroke="#3d3550" stroke-width="5"/><path d="M-14 0 h12 M4 0 h12" stroke="#9a9aa8" stroke-width="3"/></g>
  </g>
  <g transform="translate(${x + 80} ${G + 10})"><rect x="-50" y="-34" width="100" height="10" rx="4" fill="#a0663f"/><rect x="-50" y="-56" width="100" height="10" rx="4" fill="#a0663f"/><rect x="-44" y="-56" width="8" height="56" fill="#6b4a36"/><rect x="36" y="-56" width="8" height="56" fill="#6b4a36"/>${snowCap(-52, 52, -56, 4)}</g>
  ${sign(x + 470, G - 40, 'Betreten? Ja!', { size: 18, color: '#3d4f8f' })}
  ${zettel('zettel3', cx + 150, G + 84, 70)}
  ${hs('eistrupp', [['#e5484d', -46], ['#36a36a', 0], ['#2f7de1', 46]].map(([c, dx]) =>
    `<g transform="translate(${dx} 0)"><use href="#elf" x="-30" y="-110" width="60" height="110" style="--hat:${c};--band:#f7d23c;--pom:#fff"/>
      <rect x="18" y="-96" width="5" height="96" rx="2" fill="#f4f1ff"/><path d="M18 -86 h5 M18 -66 h5 M18 -46 h5 M18 -26 h5" stroke="${c}" stroke-width="6"/></g>`).join(''), cx + 10, G - 4)}
  ${hs('gustav', '<use href="#snowman" x="-50" y="-165" width="100" height="165"/>', x + 182, G - 2)}
  ${sign(cx, G + 160, 'Eislaufteich')}`;
}

/** Rennrad in Seitenansicht (Räder auf y = 0 der Gruppe), Rahmen rot, Helm am Lenker */
const roadBike = (x, y, s = 1) => {
  const wheel = (cx) => `<circle cx="${cx}" r="21" fill="none" stroke="#2b2b3a" stroke-width="4.5"/>
    <circle cx="${cx}" r="17.5" fill="none" stroke="#9a9aa8" stroke-width="1.6"/>
    <path d="M${cx} -17 V17 M${cx - 17} 0 H${cx + 17} M${cx - 12} -12 L${cx + 12} 12 M${cx - 12} 12 L${cx + 12} -12" stroke="#c9cde0" stroke-width=".8"/>
    <circle cx="${cx}" r="2.6" fill="#4a4a5a"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linecap="round" stroke-linejoin="round">
    ${wheel(-30)}${wheel(30)}
    <path d="M-25 -2.2 L-6 1.6 M-25 2.5 L-6 9.5" stroke="#4a4a5a" stroke-width="1.2" fill="none"/>
    <circle cx="-30" r="4" fill="none" stroke="#4a4a5a" stroke-width="2"/>
    <g fill="none" stroke="#e5484d" stroke-width="3.6">
      <path d="M-30 0 L-5 4 L-14 -27 Z"/><path d="M-14 -27 L19 -29 L21.5 -20.5 L-5 4"/>
    </g>
    <path d="M21.5 -20.5 Q24 -9 30 0" stroke="#e5484d" stroke-width="3" fill="none"/>
    <path d="M19 -29 L21.5 -20.5" stroke="#f4f1ff" stroke-width="1.4"/>
    <rect x="3" y="-14" width="4.5" height="10" rx="2" fill="#5ad1ff" transform="rotate(-42 5 -9)"/>
    <path d="M-14 -27 L-16.2 -34" stroke="#4a4a5a" stroke-width="2.4"/>
    <path d="M-24 -35.5 Q-17 -38 -9 -35.5" stroke="#2b2b3a" stroke-width="3.4" fill="none"/>
    <path d="M19 -29 L19.5 -32.5 L26 -33.5" stroke="#4a4a5a" stroke-width="2.4" fill="none"/>
    <path d="M26 -33.5 q6 -1 6.5 5 q0.5 6 -5 6.5" stroke="#2b2b3a" stroke-width="2.6" fill="none"/>
    <circle cx="-5" cy="4" r="6" fill="none" stroke="#4a4a5a" stroke-width="2"/>
    <path d="M-5 4 L-1 13" stroke="#4a4a5a" stroke-width="2.6"/><path d="M-4.5 13 h7" stroke="#2b2b3a" stroke-width="2.6"/>
    <path d="M27 -28 q-1 -9 7 -10 q8 1 7 10 z" fill="#f7d23c" stroke="#c9a227" stroke-width="1.2"/>
    <path d="M30 -36 l2 6 M36 -37 l-1 7" stroke="#c9a227" stroke-width="1.2"/>
  </g>`;
};

export function camping(x) {
  return `
  ${pine(x + 30, G - 40, 1.2, '#2a5f50')}
  ${lights(x + 230, G - 190, x + 400, G - 150, 10, 9, 51)}
  ${hs('wohnmobil', `<g transform="translate(${x + 40} ${G})">
    <rect x="40" y="-196" width="120" height="10" rx="3" fill="#3d4f8f"/><path d="M52 -196 v10 M76 -196 v10 M100 -196 v10 M124 -196 v10 M148 -196 v10" stroke="#5ad1ff" stroke-width="2"/>
    <path d="M8 -34 Q0 -34 0 -46 V-166 Q0 -184 18 -184 H222 Q238 -184 245 -170 L270 -114 Q296 -106 302 -88 V-48 Q302 -34 288 -34 Z" fill="#eef0f7"/>
    ${snowCap(4, 236, -184, 10)}
    <path d="M0 -60 H302 V-46 Q302 -34 288 -34 H8 Q0 -34 0 -46Z" fill="#c9cde0"/>
    <rect x="0" y="-78" width="302" height="10" fill="#2f7de1"/>
    <path d="M232 -166 L258 -114 H216 V-158 Q216 -166 224 -166Z" fill="#5ad1ff" opacity=".85"/>
    <path d="M212 -166 V-40" stroke="#c9cde0" stroke-width="3"/>
    <rect x="140" y="-160" width="64" height="118" rx="6" fill="none" stroke="#c9cde0" stroke-width="3"/><rect x="146" y="-106" width="12" height="5" rx="2" fill="#9a9aa8"/>
    ${win(70, -152, 56, 36, { flicker: true })}
    <rect x="16" y="-152" width="38" height="36" rx="8" fill="#3d3550"/>
    <circle cx="294" cy="-78" r="7" fill="#ffd66b"/><rect x="286" y="-56" width="18" height="8" rx="3" fill="#9a9aa8"/>
    <circle cx="62" cy="-30" r="26" fill="#2b2b3a"/><circle cx="62" cy="-30" r="10" fill="#9a9aa8"/>
    <circle cx="246" cy="-30" r="26" fill="#2b2b3a"/><circle cx="246" cy="-30" r="10" fill="#9a9aa8"/>
    <!-- leerer Heckträger: das Rennrad fährt hinten mit, auf dem Platz lehnt es am Wagen -->
    <path d="M0 -112 h-12 v66 h12 M-12 -80 h12" stroke="#4a4a5a" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <ellipse cx="158" cy="5" rx="66" ry="5" fill="#3d3550" opacity=".18"/>${roadBike(158, -22, 1.25)}
  </g>`)}
  <g transform="translate(${x + 410} ${G}) rotate(-3 90 0)">
    <path d="M0 -40 q-2 -110 90 -120 q90 10 90 120 z" fill="#fbf0d8"/>
    <path d="M0 -70 h180" stroke="#5fb3a1" stroke-width="14"/>
    ${snowCap(10, 170, -150, 12)}
    <circle cx="60" cy="-110" r="20" fill="#ffd66b" stroke="#fff" stroke-width="5"/>
    <rect x="110" y="-120" width="40" height="80" rx="16" fill="#5fb3a1"/>
    <circle cx="90" cy="-22" r="20" fill="#2b2b3a"/><circle cx="90" cy="-22" r="7" fill="#9a9aa8"/>
    <path d="M180 -36 h30" stroke="#3d3550" stroke-width="6"/>
    <g transform="translate(-18 0) rotate(-14)"><path d="M0 0 q-6 -100 10 -150 q14 50 10 150z" fill="#f7d23c"/><path d="M8 -150 q40 40 30 110 l-28 4z" fill="#e5484d" opacity=".9"/></g>
  </g>
  ${hs('henk', '<use href="#henk" x="-40" y="-175" width="80" height="175"/>', x + 372, G + 12)}
  <g transform="translate(${x + 300} ${G + 30})">
    <path d="M-30 0 l60 -14 M-30 -14 l60 14" stroke="#6b4a36" stroke-width="10" stroke-linecap="round"/>
    <path class="flame" d="M0 -10 c-26 0 -24 -30 -6 -54 c4 18 14 10 12 -8 c22 20 26 62 -6 62z" fill="#f08a4b"/>
    <path class="flame flame2" d="M0 -12 c-12 0 -12 -16 -2 -28 c4 10 10 6 8 -2 c10 12 8 30 -6 30z" fill="#ffd66b"/>
  </g>
  ${sign(x + 300, G + 70, 'Campingplatz Tannenblick', { size: 20 })}`;
}

export function wald(x) {
  let trees = '';
  [[20, -60, 1.3, '#2a5f50'], [120, -90, 1.0, '#2f6b57'], [400, -100, 1.1, '#2a5f50'], [480, -40, 1.4, '#2f6b57'], [560, -80, 1.2, '#2a5f50'], [610, -30, 1.5, '#2f6b57']]
    .forEach(([tx, ty, s, c]) => { trees += pine(x + tx, G + ty, s, c); });
  return `
  ${trees}
  <g transform="translate(${x + 340} ${G})">
    <path d="M-50 -60 h100 l-14 40 h-72z" fill="#a0663f"/><path d="M-50 -60 l20 -30 h60 l20 30" fill="none" stroke="#6b4a36" stroke-width="6"/>
    <path d="M-36 -64 q10 -14 20 0 q10 -16 22 0 q10 -12 22 0" fill="#c9a227"/>
    <rect x="-44" y="-22" width="8" height="22" fill="#6b4a36"/><rect x="36" y="-22" width="8" height="22" fill="#6b4a36"/>
  </g>
  ${hs('ute', '<use href="#owl" x="-30" y="-62" width="60" height="62"/>', x + 482, G - 118)}
  ${hs('kasimir', `<g class="breathe"><use href="#reindeer" x="-100" y="-210" width="210" height="210"/></g>`, x + 210, G + 14)}
  ${sign(x + 300, G + 70, 'Waldrand')}`;
}
